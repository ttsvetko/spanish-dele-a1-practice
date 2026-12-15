import {Component,OnInit,NgZone} from '@angular/core';
import {CommonModule} from '@angular/common';
import {MatToolbarModule} from '@angular/material/toolbar';
import {MatSidenavModule} from '@angular/material/sidenav';
import {MatListModule} from '@angular/material/list';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatChipsModule} from '@angular/material/chips';
import {MatTabsModule} from '@angular/material/tabs';
import {MatProgressBarModule} from '@angular/material/progress-bar';
import {MatRadioModule} from '@angular/material/radio';
import {MatIconModule} from '@angular/material/icon';
import {MatDividerModule} from '@angular/material/divider';
import {MatExpansionModule} from '@angular/material/expansion';
import {MatSnackBar,MatSnackBarModule} from '@angular/material/snack-bar';
import {MatSelectModule} from '@angular/material/select';
import {MatFormFieldModule} from '@angular/material/form-field';
import {ProgressSyncService} from './progress-sync.service';
import {mergeProgress} from './progress-data';
import {readProgress,writeProgress} from './progress-storage';
import {toggleCompletedUnit,addLearnedWord,prependQuizResult,prependLearningTestResult,migrateA1Progress,unitProgressKey,emptyProgress} from './progress-actions';
import {buildAppLocation,parseAppLocation,migrateLegacyHash,parseLegacyUnitIndex} from './app-routing';
import {createFlashcardDeck,restoreFlashcardDeck} from './flashcard-data';
import {LearningTestPlayerComponent} from './learning-test-player.component';
import {LearningLibraryComponent} from './learning-library.component';
import {LearningContentService} from './learning-content.service';
import {ContentTestEntry,LearningLevelEntry,LearningTest} from './learning-content.models';

declare global { interface Window { LESSONS:any[]; QUIZ:any[]; VOCAB:any[]; GENERAL_TESTS:any[]; VERBS:any[]; VERB_CONJUGATIONS:any[]; } }
@Component({
 selector:'app-root',standalone:true,imports:[CommonModule,LearningTestPlayerComponent,LearningLibraryComponent,MatToolbarModule,MatSidenavModule,MatListModule,MatButtonModule,MatCardModule,MatChipsModule,MatTabsModule,MatProgressBarModule,MatRadioModule,MatIconModule,MatDividerModule,MatExpansionModule,MatSnackBarModule,MatSelectModule,MatFormFieldModule],
 templateUrl:'./app.component.html'
})
export class AppComponent implements OnInit {
 catalogLevels:LearningLevelEntry[]=[]; units=window.LESSONS||[]; quiz=window.QUIZ||[]; vocab=window.VOCAB||[]; tests=window.GENERAL_TESTS||[]; verbs=window.VERBS||[]; verbConjugations=window.VERB_CONJUGATIONS||[];
 view='levels'; selectedLevel:string|null=null; activeLearningTest:LearningTest|null=null; activeGrammarTopicId:string|null=null; dictionaryQuery=''; activeLetter='A'; selectedWord:any=null; current=0; quizUnit:number|null=null; selectedTest:any=null; qIndex=0; answers:Record<number,number>={}; resultShown=false;
 cardUnit:number|null=null; cardIndex=0; revealed=false; deck:any[]=[]; learnedReviewMode=false;
 completed:number[]=[]; completedUnits:string[]=[]; learned:string[]=[]; quizResults:any[]=[]; learningTestResults:any[]=[]; authUser:any=null; authBusy=false; firebaseConfigured=false; private cloudSaveWarningShown=false; mobileOpen=false; desktopOpen=true; isMobile=window.matchMedia('(max-width: 800px)').matches;
 constructor(private snack:MatSnackBar,private progressSync:ProgressSyncService,private zone:NgZone,private content:LearningContentService){}
 ngOnInit(){this.firebaseConfigured=this.progressSync.configured;const savedLevel=localStorage.getItem('selectedLearningLevel');this.selectedLevel=savedLevel&&/^[A-Z][A-Z0-9-]*$/.test(savedLevel)?savedLevel:null;const stored=readProgress(localStorage);this.completed=stored.completed;this.completedUnits=stored.completedUnits;this.learned=stored.learned;this.quizResults=stored.quizResults;this.learningTestResults=stored.learningTestResults;this.restorePendingRoute();this.restoreLegacyHashRoute();this.applyLocation();window.addEventListener('popstate',()=>this.zone.run(()=>this.applyLocation()));window.addEventListener('pageshow',()=>this.zone.run(()=>this.applyLocation()));window.addEventListener('resize',()=>{this.isMobile=window.matchMedia('(max-width: 800px)').matches;});void this.loadCatalogLevels();void this.initializeCloudSync();}
  private async loadCatalogLevels(){try{const catalog=await this.content.loadCatalog();this.catalogLevels=catalog.levels;this.migrateLoadedA1Progress();if(this.selectedLevel&&!this.catalogLevels.some(level=>level.id===this.selectedLevel)){this.selectedLevel=null;localStorage.removeItem('selectedLearningLevel');}this.applyLocation();}catch(error){console.error('Could not load learning catalogue for progress view.',error);this.catalogLevels=[];this.selectedLevel=null;localStorage.removeItem('selectedLearningLevel');if(this.view==='home')this.view='levels';}}
 private progressPayload(){return {completed:this.completed,completedUnits:this.completedUnits,learned:this.learned,quizResults:this.quizResults,learningTestResults:this.learningTestResults};}
 private save(){writeProgress(localStorage,this.progressPayload());void this.progressSync.saveProgress(this.progressPayload()).then(()=>{this.cloudSaveWarningShown=false;}).catch(error=>{console.error('Cloud progress save failed; local progress remains saved.',error);if(!this.cloudSaveWarningShown){this.cloudSaveWarningShown=true;this.snack.open('Локалният напредък е запазен, но облачната синхронизация не успя. Провери връзката си.','OK',{duration:5000});}});}
 private mergeProgress(cloud:any,local:any){const merged=mergeProgress(cloud,local);this.completed=merged.completed;this.completedUnits=merged.completedUnits;this.learned=merged.learned;this.quizResults=merged.quizResults;this.learningTestResults=merged.learningTestResults;this.migrateLoadedA1Progress();}
 private migrateLoadedA1Progress(){const a1=this.catalogLevels.find(level=>level.id==='A1');if(!a1)return;const migrated=migrateA1Progress(this.progressPayload(),a1.units);if(migrated.completedUnits.length!==this.completedUnits.length||migrated.completedUnits.some(key=>!this.completedUnits.includes(key))){this.completedUnits=migrated.completedUnits;this.save();}}
 private async initializeCloudSync(){if(!this.firebaseConfigured)return;try{this.authUser=await this.progressSync.initialize();const cloud=await this.progressSync.loadProgress();this.mergeProgress(cloud,this.progressPayload());this.save();}catch(error){console.error(error);this.snack.open('Не успяхме да синхронизираме прогреса. Локалните данни са запазени.','OK',{duration:3500});}}
 async logoutGoogle(){this.authBusy=true;try{this.authUser=await this.progressSync.logoutGoogle();await this.progressSync.saveProgress(this.progressPayload());this.snack.open('Излезе от Google профила. Продължаваш като гост.','OK',{duration:3000});}catch(error:any){console.error(error);this.snack.open('Не успяхме да излезем от профила. '+(error?.message||''),'OK',{duration:4500});}finally{this.authBusy=false;}}
 async connectGoogle(){if(!this.firebaseConfigured){this.snack.open('Firebase още не е конфигуриран. Виж настройките в README.','OK',{duration:3500});return;}this.authBusy=true;try{this.authUser=await this.progressSync.connectGoogle();const cloud=await this.progressSync.loadProgress();this.mergeProgress(cloud,this.progressPayload());this.save();this.snack.open('Google профилът е свързан. Прогресът е синхронизиран.','OK',{duration:3000});}catch(error:any){console.error(error);this.snack.open('Входът с Google не беше успешен. '+(error?.message||''),'OK',{duration:4500});}finally{this.authBusy=false;}}
 private get basePath(){const href=document.querySelector('base')?.getAttribute('href')||'/';return href.endsWith('/')?href:href+'/';}
 private restorePendingRoute(){try{const pending=sessionStorage.getItem('__spanish_spa_path');if(pending){sessionStorage.removeItem('__spanish_spa_path');if(pending.startsWith(this.basePath)){history.replaceState({appRoute:true},'',pending);}}}catch(error){console.warn('Could not restore deep link from session storage.',error);}}
 private restoreLegacyHashRoute(){const migrated=migrateLegacyHash(location.hash,location.search,this.basePath);if(migrated)history.replaceState({appRoute:true},'',migrated);}
 private applyLocation(){
  const {segments:p,query}=parseAppLocation(location.pathname,location.search,this.basePath);
  this.dictionaryQuery=query.get('q')??'';
  if(p[0]!=='grammar')this.activeGrammarTopicId=null;
  if(p[0]==='grammar'){const entry=this.catalogLevels.flatMap(level=>level.grammar.map(topic=>({level,topic}))).find(item=>item.topic.id===p[1]);if(entry){this.selectedLevel=entry.level.id;this.activeGrammarTopicId=entry.topic.id;this.view='levels';}else{this.activeGrammarTopicId=null;this.view='levels';}}
  else if(p[0]==='learning-test'){const entry=this.catalogLevels.flatMap(level=>level.tests.map(test=>({level,test}))).find(item=>item.test.id===p[1]);if(entry){this.selectedLevel=entry.level.id;this.activeLearningTest=entry.test.content;this.view='new-test';}else{this.view='levels';}}
  else if(p[0]==='unit'){const index=parseLegacyUnitIndex(p[1],this.units.length);if(this.selectedLevel==='A1'&&index!==null){this.current=index;this.view='unit'}else{this.view='levels';if(this.selectedLevel!=='A1'){this.selectedLevel=null;localStorage.removeItem('selectedLearningLevel');}}}
  else if(p[0]==='word'){this.selectedWord=this.vocab.find((w:any)=>String(w[3])===p[1])||null;this.view=this.selectedWord?'word':'dictionary'}
  else if(p[0]==='flashcards'){
    this.learnedReviewMode=p[1]==='learned';
    const unitSegment=this.learnedReviewMode?p[2]:p[1];
    this.cardUnit=unitSegment&&unitSegment!=='all'?Number(unitSegment):null;
    this.view='cards';
    const targetSegment=this.learnedReviewMode?p[3]:p[2];
    const restored=restoreFlashcardDeck(this.vocab,this.cardUnit,this.learned,targetSegment??null,Math.random,this.learnedReviewMode);
    this.deck=restored.deck;this.cardIndex=restored.index;this.revealed=false;
  }else if(p[0]==='new-test'){this.view='new-test'}else if(p[0]==='levels'){this.view='levels'}else if(p[0]==='progress'){this.view='progress'}else if(p[0]==='dictionary'){this.view='dictionary'}else if(p[0]==='tests'){this.view='quiz';this.quizUnit=p[1]==='unit'?+p[2]:null;this.selectedTest=p[1]==='general'?this.tests.find(t=>t.id===p[2])||null:null;this.qIndex=0;this.answers={};this.resultShown=false}else{this.view=this.selectedLevel?'home':'levels'}
 }
 private route(path:string){
  const query=path==='dictionary'&&this.dictionaryQuery.trim()?'?q='+encodeURIComponent(this.dictionaryQuery.trim()):'';
  const target=buildAppLocation(this.basePath,path,query);
  if(location.pathname+location.search!==target)history.pushState({appRoute:true},'',target);
 }
 updateDictionaryQuery(value:string){
  this.dictionaryQuery=value;
  const query=value.trim()?'?q='+encodeURIComponent(value.trim()):'';
  history.replaceState({appRoute:true},'',buildAppLocation(this.basePath,'dictionary',query));
 }
 get currentUnit(){return this.units[this.current]||this.units[0]}
 get words(){return this.vocab.filter(v=>v[0]===this.current)}
 get selectedWordInfo(){
  const w=this.selectedWord;if(!w)return null;
  const id=String(w[3]||'');
  const verb=this.verbs.find((v:any)=>v.id===id)||null;
  const conjugations=this.verbConjugations.filter((c:any)=>c.verb_id===id);
  return {word:w,partOfSpeech:w[6],subcategory:w[7],gender:w[8],article:w[9],singular:w[10],plural:w[11],masculine:w[12],feminine:w[13],pluralNotes:w[14],grammarNotes:w[15],unit:w[0],exampleEs:w[19],exampleBg:w[20],verb,conjugations};
}
getWordType(word:any){
  const labels:any={noun:'Съществително',adjective:'Прилагателно',verb:'Глагол',adverb:'Наречие',numeral:'Числително',interjection:'Междуметие',expression:'Израз'};
  return labels[word?.[6]]||'Дума';
}
getWordShortMeta(word:any){
  const pos=word?.[6];const gender=word?.[8];const article=word?.[9];
  if(pos==='noun')return [gender==='masculine'?'м.р.':gender==='feminine'?'ж.р.':gender==='common'?'общ род':null,article].filter(Boolean).join(' · ');
  if(pos==='verb'){const v=this.verbs.find((x:any)=>x.id===word?.[3]);return v?[v.verb_group,this.getStemChangeShortLabel(v.stem_change)].filter(Boolean).join(' · '):'инфинитив';}
  return pos==='adjective'?'съгласуване по род и число':'';
}
getConjugationTypeLabel(type:string){
  return type==='regular'?'Редовен':type==='stem_changing'?'С промяна на гласната в основата':type==='irregular'?'Неправилен':'Не е посочен';
}
getStemChangeShortLabel(change:string){
  return change?('промяна '+change):'';
}
getStemChangeDescription(change:string){
  if(!change)return 'Не е посочена промяна в CSV.';
  return 'При спрежението гласната в основата се променя: '+change+'.';
}
get dictionaryEntries(){
  const q=this.dictionaryQuery.trim().toLocaleLowerCase('bg');
  return this.vocab.filter((w:any)=>!q||String(w[1]).toLocaleLowerCase('bg').includes(q)||String(w[2]).toLocaleLowerCase('bg').includes(q))
    .slice().sort((a:any,b:any)=>String(a[1]).localeCompare(String(b[1]),'es',{sensitivity:'base'}));
 }
 get dictionaryGroups(){
  const groups=new Map<string,any[]>();
  for(const word of this.dictionaryEntries){
   const letter=String(word[1]).charAt(0).toLocaleUpperCase('es');
   if(!groups.has(letter))groups.set(letter,[]);
   groups.get(letter)!.push(word);
  }
  return [...groups.entries()].map(([letter,words])=>({letter,words}));
 }
 get dictionaryLetters(){return this.dictionaryGroups.map(g=>g.letter)}
 get questions(){if(this.selectedTest)return this.selectedTest.questions||[];return this.quiz.filter(q=>this.quizUnit===null||q.unit===this.quizUnit)}
 get activeQuestion(){return this.questions[this.qIndex]}
 get score(){return this.questions.filter((q:any,i:number)=>this.answers[i]===q.c).length}
 get learningLevelStats(){return this.catalogLevels.map(entry=>{const results=this.learningTestResults.filter((r:any)=>r.level===entry.id);const best=results.reduce((value:number,r:any)=>Math.max(value,Number(r.percentage)||0),0);const average=results.length?Math.round(results.reduce((sum:number,r:any)=>sum+(Number(r.percentage)||0),0)/results.length):0;return {level:entry.id,attempts:results.length,best,average,available:true};});}
 get selectedLevelEntry(){return this.catalogLevels.find(entry=>entry.id===this.selectedLevel)||null;}
 get catalogUnits(){return this.selectedLevelEntry?.units||[];}
 legacyUnitIndex(unitId:string):number|null{const match=/^unidad-(\d+)$/.exec(unitId);if(!match)return null;const index=Number(match[1]);return Number.isInteger(index)&&index>=0&&index<this.units.length?index:null;}
 get legacyA1UnitCount(){return this.catalogLevels.find(entry=>entry.id==='A1')?.units.length||this.units.length;}
 get learningUnitStats(){const level=this.catalogLevels.find(entry=>entry.id===(this.selectedLevel||'A1'));return (level?.units||[]).map((unit:any)=>{const results=this.learningTestResults.filter((r:any)=>r.level===level?.id&&r.unitId===unit.id);const best=results.reduce((value:number,r:any)=>Math.max(value,Number(r.percentage)||0),0);const legacyIndex=level?.id==='A1'?this.legacyUnitIndex(unit.id):null;return {unitId:unit.id,title:unit.title,reviewed:this.completedUnits.includes(unitProgressKey(level?.id||'A1',unit.id)),attempts:results.length,best};});}
 get progressUnitTotal(){return (this.selectedLevel||'A1')==='A1'?this.legacyA1UnitCount:this.learningUnitStats.length}
 get progressUnitCompleted(){return (this.selectedLevel||'A1')==='A1'?this.completed.length:this.learningUnitStats.filter(unit=>unit.reviewed).length}
 get progress(){return Math.round(this.completed.length/Math.max(1,this.legacyA1UnitCount)*100)}
 get learnedPct(){return this.vocab.length?Math.round(this.learned.length/this.vocab.length*100):0}
 toggleSidenav(){if(this.isMobile)this.mobileOpen=!this.mobileOpen;else this.desktopOpen=!this.desktopOpen;}
 open(view:string){this.view=(view==='home'&&!this.selectedLevel)?'levels':view;this.mobileOpen=false;if(view==='home')this.route('home');if(view==='progress')this.route('progress');if(view==='new-test')this.route('new-test');if(view==='levels')this.route('levels');if(view==='dictionary'){this.dictionaryQuery='';this.route('dictionary')}if(view==='quiz'){this.quizUnit=null;this.selectedTest=null;this.qIndex=0;this.answers={};this.route('tests')}if(view==='cards'){this.cardUnit=null;this.learnedReviewMode=false;this.shuffle();this.syncCardRoute()}}
 openWord(word:any){
  if(!word)return;this.selectedWord=word;this.view='word';this.mobileOpen=false;
  this.route('word/'+word[3]);
}
studySelectedWord(){
  const word=this.selectedWord;if(!word)return;
  this.cardUnit=null;this.learnedReviewMode=false;this.deck=[word];this.cardIndex=0;this.revealed=false;this.view='cards';
  this.route('flashcards/all/'+word[3]);
}
private syncCardRoute(){
  const id=this.card?.[3];const unit=this.cardUnit===null?'all':String(this.cardUnit);
  const prefix=this.learnedReviewMode?'flashcards/learned/':'flashcards/';
  this.route(id?prefix+unit+'/'+id:prefix+unit);
}
jumpToLetter(letter:string){
  this.activeLetter=letter;
  document.getElementById('dict-letter-'+letter)?.scrollIntoView({behavior:'smooth',block:'start'});
 }
 openDictionaryWord(word:any){this.openWord(word)}
 onLevelSelected(level:string){if(!/^[A-Z][A-Z0-9-]*$/.test(level))return;this.selectedLevel=level;localStorage.setItem('selectedLearningLevel',level);this.snack.open('Избрано ниво '+level+'. Учебното съдържание е достъпно.','OK',{duration:2500});}
 onLevelUnavailable(){this.selectedLevel=null;localStorage.removeItem('selectedLearningLevel');if(this.view==='home')this.view='levels';}
 openCatalogUnit(unitId:string){const legacyIndex=this.selectedLevel==='A1'?this.legacyUnitIndex(unitId):null;if(legacyIndex!==null){this.openUnit(legacyIndex);return;}this.view='levels';this.mobileOpen=false;this.route('levels');this.snack.open('Избери граматичната тема или тест от каталога за '+(this.selectedLevel||'това ниво')+'.','OK',{duration:3500});}
 openUnit(i:number){if(this.selectedLevel!=='A1'||!Number.isInteger(i)||i<0||i>=this.units.length)return;this.current=i;this.view='unit';this.mobileOpen=false;this.route('unit/'+i)}
 markDone(){this.completed=toggleCompletedUnit(this.completed,this.current);const unitId=this.catalogLevels.find(level=>level.id==='A1')?.units.find(unit=>this.legacyUnitIndex(unit.id)===this.current)?.id;if(unitId){this.completedUnits=this.completedUnits.includes(unitProgressKey('A1',unitId))?this.completedUnits.filter(id=>id!==unitProgressKey('A1',unitId)):[...this.completedUnits,unitProgressKey('A1',unitId)];}this.save();this.snack.open('Напредъкът е запазен','OK',{duration:1800})}
 openCards(unit:number|null){this.learnedReviewMode=false;this.cardUnit=unit;this.cardIndex=0;this.revealed=false;this.shuffle();this.view='cards';this.syncCardRoute()}
 private shuffle(){this.deck=createFlashcardDeck(this.vocab,this.cardUnit,this.learned)}
 flip(){this.revealed=!this.revealed}
 previousCard(){if(!this.deck.length)return;this.cardIndex=(this.cardIndex-1+this.deck.length)%this.deck.length;this.revealed=false;this.syncCardRoute()}
 nextCard(){if(!this.deck.length)return;this.cardIndex=(this.cardIndex+1)%this.deck.length;this.revealed=false;this.syncCardRoute()}
 known(){const word=this.card?.[1];if(!word)return;const updated=addLearnedWord(this.learned,word);if(updated!==this.learned){this.learned=updated;this.save()}this.deck.splice(this.cardIndex,1);if(this.cardIndex>=this.deck.length)this.cardIndex=0;this.revealed=false;this.syncCardRoute();}
 get card(){return this.deck[this.cardIndex]}
 get cardsInSelection(){return this.vocab.filter((w:any)=>this.cardUnit===null||w[0]===this.cardUnit)}
 get learnedInSelection(){return this.cardsInSelection.filter((w:any)=>this.learned.includes(w[1])).length}
 get remainingInSelection(){return Math.max(0,this.cardsInSelection.length-this.learnedInSelection)}
 get selectionLearnedPct(){return this.cardsInSelection.length?Math.round(this.learnedInSelection/this.cardsInSelection.length*100):0}
 reviewLearned(){this.learnedReviewMode=true;this.deck=createFlashcardDeck(this.vocab,this.cardUnit,this.learned,Math.random,true);this.cardIndex=0;this.revealed=false;this.syncCardRoute()}

 startTest(test:any=null,unit:number|null=null){this.selectedTest=test;this.quizUnit=unit;this.qIndex=0;this.answers={};this.resultShown=false;this.view='quiz';this.route(test?'tests/general/'+test.id:unit===null?'tests':'tests/unit/'+unit)}
 chooseAnswer(i:number){this.answers[this.qIndex]=i}
 nextQuestion(){if(this.answers[this.qIndex]===undefined){this.snack.open('Избери отговор, за да продължиш.','OK',{duration:2000});return}if(this.qIndex<this.questions.length-1)this.qIndex++;else{this.resultShown=true;const title=this.selectedTest?.title||(this.quizUnit===null?'Общ тест A1':'Unidad '+this.quizUnit);this.quizResults=prependQuizResult(this.quizResults,{id:Date.now().toString(),title,score:this.score,total:this.questions.length,date:new Date().toISOString()});this.save();}}
 previousQuestion(){this.qIndex=Math.max(0,this.qIndex-1)}
 restartTest(){this.qIndex=0;this.answers={};this.resultShown=false}
 onGrammarSelected(topicId:string){this.activeGrammarTopicId=topicId;this.route('grammar/'+topicId);}
 openCatalogGrammar(levelId:string,topicId:string){this.selectedLevel=levelId;localStorage.setItem('selectedLearningLevel',levelId);this.activeGrammarTopicId=topicId;this.view='levels';this.mobileOpen=false;this.route('grammar/'+topicId);}
 openCatalogTest(levelId:string,test:ContentTestEntry){this.selectedLevel=levelId;localStorage.setItem('selectedLearningLevel',levelId);this.openManifestTest(test);}
 openCatalogDictionary(levelId:string){if(levelId!=='A1'||!this.vocab.length)return;this.selectedLevel=levelId;localStorage.setItem('selectedLearningLevel',levelId);this.dictionaryQuery='';this.view='dictionary';this.mobileOpen=false;this.route('dictionary');}
 openManifestTest(test:ContentTestEntry){const level=this.catalogLevels.find(item=>item.tests.some(entry=>entry.id===test.id));if(level){this.selectedLevel=level.id;localStorage.setItem('selectedLearningLevel',level.id);}this.activeLearningTest=test.content;this.view='new-test';this.mobileOpen=false;this.route('learning-test/'+test.id);}
 onLearningTestCompleted(result:{testId:string;level:string;unitId?:string;title:string;score:number;maxScore:number;percentage:number;date:string}){this.learningTestResults=prependLearningTestResult(this.learningTestResults,{...result,id:result.testId+':'+Date.now()});this.save();this.snack.open('Резултатът от теста е запазен','OK',{duration:2200});}
 resetProgress(){if(confirm('Сигурен ли си, че искаш да нулираш напредъка? Това ще изтрие локалните данни и ще синхронизира празен прогрес със свързания профил, ако има такъв.')){const empty=emptyProgress();this.completed=empty.completed;this.completedUnits=empty.completedUnits;this.learned=empty.learned;this.quizResults=empty.quizResults;this.learningTestResults=empty.learningTestResults;this.save();this.snack.open('Напредъкът е нулиран','OK',{duration:2000})}}
}