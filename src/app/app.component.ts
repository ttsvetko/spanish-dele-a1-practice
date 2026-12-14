import {Component,OnInit} from '@angular/core';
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

declare global { interface Window { LESSONS:any[]; QUIZ:any[]; VOCAB:any[]; GENERAL_TESTS:any[]; } }
@Component({
 selector:'app-root',standalone:true,imports:[CommonModule,MatToolbarModule,MatSidenavModule,MatListModule,MatButtonModule,MatCardModule,MatChipsModule,MatTabsModule,MatProgressBarModule,MatRadioModule,MatIconModule,MatDividerModule,MatExpansionModule,MatSnackBarModule,MatSelectModule,MatFormFieldModule],
 templateUrl:'./app.component.html'
})
export class AppComponent implements OnInit {
 units=window.LESSONS||[]; quiz=window.QUIZ||[]; vocab=window.VOCAB||[]; tests=window.GENERAL_TESTS||[];
 view='home'; current=0; expandedGrammar=0; quizUnit:number|null=null; selectedTest:any=null; qIndex=0; answers:Record<number,number>={}; resultShown=false;
 cardUnit:number|null=null; cardIndex=0; revealed=false; deck:any[]=[];
 completed:number[]=[]; learned:string[]=[]; mobileOpen=false; desktopOpen=true; isMobile=window.matchMedia('(max-width: 800px)').matches;
 constructor(private snack:MatSnackBar){}
 ngOnInit(){this.completed=this.read('a1done');this.learned=this.read('a1words');this.applyLocation();window.addEventListener('hashchange',()=>this.applyLocation());window.addEventListener('resize',()=>{this.isMobile=window.matchMedia('(max-width: 800px)').matches;});}
 private read(key:string):any[]{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
 private save(){localStorage.setItem('a1done',JSON.stringify(this.completed));localStorage.setItem('a1words',JSON.stringify(this.learned))}
 private applyLocation(){const p=location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);if(p[0]==='unit'){this.current=+p[1]||0;this.view='unit'}else if(p[0]==='flashcards'){this.cardUnit=p[1]===undefined?null:+p[1];this.view='cards';this.shuffle()}else if(p[0]==='progress'){this.view='progress'}else if(p[0]==='tests'){this.view='quiz';this.quizUnit=p[1]==='unit'?+p[2]:null;this.selectedTest=p[1]==='general'?this.tests.find(t=>t.id===p[2])||null:null;this.qIndex=0;this.answers={}}else{this.view='home'} }
 private route(path:string){location.hash='/'+path}
 get currentUnit(){return this.units[this.current]||this.units[0]}
 get words(){return this.vocab.filter(v=>v[0]===this.current)}
 get questions(){if(this.selectedTest)return this.selectedTest.questions||[];return this.quiz.filter(q=>this.quizUnit===null||q.unit===this.quizUnit)}
 get activeQuestion(){return this.questions[this.qIndex]}
 get score(){return this.questions.filter((q:any,i:number)=>this.answers[i]===q.c).length}
 get progress(){return Math.round(this.completed.length/9*100)}
 get learnedPct(){return this.vocab.length?Math.round(this.learned.length/this.vocab.length*100):0}
 toggleSidenav(){if(this.isMobile)this.mobileOpen=!this.mobileOpen;else this.desktopOpen=!this.desktopOpen;}
 open(view:string){this.view=view;this.mobileOpen=false;if(view==='home')this.route('home');if(view==='progress')this.route('progress');if(view==='quiz'){this.quizUnit=null;this.selectedTest=null;this.qIndex=0;this.answers={};this.route('tests')}if(view==='cards'){this.cardUnit=null;this.shuffle();this.route('flashcards')}}
 openUnit(i:number){this.current=i;this.view='unit';this.mobileOpen=false;this.route('unit/'+i)}
 openTopic(topic:string){
  const grammar=this.currentUnit.grammar||[];
  const key=topic.toLocaleLowerCase();
  let index=0;
  let best=0;
  grammar.forEach((g:any,i:number)=>{
   const title=(g.t||'').toLocaleLowerCase();
   const body=(g.bg||'').toLocaleLowerCase();
   const parts=key.split(' ');
   let score=0;
   parts.forEach((word:string)=>{if(word.length>3&&(title.includes(word)||body.includes(word)))score++;});
   if(score>best){best=score;index=i;}
  });
  this.expandedGrammar=index;
  setTimeout(function(){const panel=document.getElementById('grammar-'+index);if(panel)panel.scrollIntoView({behavior:'smooth',block:'start'});},100);
 }

 markDone(){this.completed=this.completed.includes(this.current)?this.completed.filter(x=>x!==this.current):[...this.completed,this.current];this.save();this.snack.open('Напредъкът е запазен','OK',{duration:1800})}
 openCards(unit:number|null){this.cardUnit=unit;this.cardIndex=0;this.revealed=false;this.shuffle();this.view='cards';this.route(unit===null?'flashcards':'flashcards/'+unit)}
 private shuffle(){this.deck=this.vocab.filter(v=>this.cardUnit===null||v[0]===this.cardUnit).slice().sort(()=>Math.random()-.5)}
 flip(){this.revealed=!this.revealed}
 nextCard(){if(!this.deck.length)return;this.cardIndex=(this.cardIndex+1)%this.deck.length;this.revealed=false}
 known(){const word=this.card?.[1];if(word&&!this.learned.includes(word)){this.learned.push(word);this.save()}this.nextCard()}
 get card(){return this.deck[this.cardIndex]}
 startTest(test:any=null,unit:number|null=null){this.selectedTest=test;this.quizUnit=unit;this.qIndex=0;this.answers={};this.resultShown=false;this.view='quiz';this.route(test?'tests/general/'+test.id:unit===null?'tests':'tests/unit/'+unit)}
 chooseAnswer(i:number){this.answers[this.qIndex]=i}
 nextQuestion(){if(this.answers[this.qIndex]===undefined){this.snack.open('Избери отговор, за да продължиш.','OK',{duration:2000});return}if(this.qIndex<this.questions.length-1)this.qIndex++;else this.resultShown=true}
 previousQuestion(){this.qIndex=Math.max(0,this.qIndex-1)}
 restartTest(){this.qIndex=0;this.answers={};this.resultShown=false}
 resetProgress(){if(confirm('Сигурен ли си, че искаш да изтриеш напредъка в този браузър?')){this.completed=[];this.learned=[];this.save();this.snack.open('Локалният напредък е нулиран','OK',{duration:2000})}}
}