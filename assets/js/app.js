const units = window.LESSONS;
const quiz = window.QUIZ;
const vocab = window.VOCAB;
let completed=JSON.parse(localStorage.getItem("a1done")||"[]"), learned=JSON.parse(localStorage.getItem("a1words")||"[]"), current=0, view="home", cardIndex=0, revealed=false, qIndex=0, answers={}, quizUnit=null, cardUnit=null, selectedTest=null, cardDeck=[];
const $=s=>document.querySelector(s);
const unitQuiz=()=>quiz.filter(q=>quizUnit===null||q.unit===quizUnit);
function shuffleCardDeck(){
  cardDeck=vocab.filter(v=>cardUnit===null||v[0]===cardUnit).slice();
  for(let i=cardDeck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [cardDeck[i],cardDeck[j]]=[cardDeck[j],cardDeck[i]];
  }
  const original=vocab.filter(v=>cardUnit===null||v[0]===cardUnit);
  if(cardDeck.length>1&&cardDeck.every((v,i)=>v===original[i])){
    [cardDeck[0],cardDeck[1]]=[cardDeck[1],cardDeck[0]];
  }
}
const unitCards=()=>cardDeck;
function save(){localStorage.setItem("a1done",JSON.stringify(completed));localStorage.setItem("a1words",JSON.stringify(learned));updateStats()}
function updateStats(){$("#heroProgress").style.width=(completed.length/9*100)+"%";$("#progressText").textContent=completed.length+" от 9 урока преговорени";$("#wordText").textContent=learned.length+" думи отбелязани"}
function nav(){let h=units.map((u,i)=>'<button class="navbtn '+(view==="unit"&&current===i?"active":"")+'" data-unit="'+i+'"><span class="n">'+String(i).padStart(2,"0")+"</span>"+u.title+"</button>").join("");$("#unitNav").innerHTML=h;const picker=$("#mobileUnitPicker");if(picker){picker.innerHTML='<option value="">Избери урок…</option>'+units.map((u,i)=>'<option value="'+i+'">Unidad '+i+' · '+u.title+'</option>').join("");picker.value=view==="unit"?String(current):"";picker.onchange=()=>{if(picker.value!=="")openUnit(+picker.value)}}document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view));document.querySelectorAll("[data-unit]").forEach(b=>b.onclick=()=>openUnit(+b.dataset.unit));document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{view=b.dataset.view;if(view==="quiz"){quizUnit=null;selectedTest=null;qIndex=0;answers={}}if(view==="cards"){cardUnit=null;cardIndex=0;revealed=false;shuffleCardDeck()}render()})}
function openUnit(i){current=i;view="unit";render()}
function render(){nav();if(view==="home")home();if(view==="unit")unit();if(view==="quiz")quizView();if(view==="cards")cardsView();if(view==="progress")progressView();updateStats();if(window.syncAppRoute)window.syncAppRoute()}
function home(){$("#main").innerHTML='<div class="sectionhead"><div><h2>Твоята учебна програма</h2><p>Избери урок и продължи оттам, докъдето си стигнал.</p></div></div><div class="notice">Граматиката е представена на два езика. Първо прочети българското обяснение, после испанското. Опитай да разбереш испанския текст, преди да погледнеш превода на примерите.</div><div class="unitgrid" style="margin-top:15px">'+units.map((u,i)=>'<button class="unitcard" data-open="'+i+'"><span class="unitnum">UNIDAD '+i+'</span><b>'+u.title+'</b><small>'+u.sub+'</small><div style="margin-top:9px"><span class="chip">'+(completed.includes(i)?"Преговорен ✓":"Започни урока")+'</span></div></button>').join("")+'</div><div class="panel" style="margin-top:16px"><h3>Как да учиш с платформата</h3><div class="twocol"><div><b>1. Разбери</b><p class="muted">Прочети обясненията на български и испански.</p></div><div><b>2. Приложи</b><p class="muted">Прегледай примерите и таблиците.</p></div><div><b>3. Запомни</b><p class="muted">Учи речника на всеки урок с отделни флашкарти.</p></div><div><b>4. Провери</b><p class="muted">Решавай теста на урока и следи напредъка.</p></div></div></div>';document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openUnit(+b.dataset.open))}
function unit(){
 const u=units[current];
 const words=vocab.filter(v=>v[0]===current);
 const grammarHtml=u.grammar.map((g,i)=>`<article class="panel"><h3>${i+1}. ${g.t}</h3><div class="twocol"><div class="lang bg"><h3>🇧🇬 На български</h3><p>${g.bg}</p></div><div class="lang es"><h3>🇪🇸 En español</h3><p>${g.es}</p></div></div>${g.table?`<h4>Форми · Formas</h4><table><thead><tr>${(g.headers||["Лице","-AR","-ER","-IR"]).map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${g.table.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`:""}${g.ex?`<h4>Примери · Ejemplos</h4>${g.ex.map(e=>`<div class="example"><strong>${e[0]}</strong><span class="muted">${e[1]}</span></div>`).join("")}`:""}</article>`).join("");
 const vocabHtml=`<section class="panel"><div class="sectionhead"><div><h3>Нови думи · Vocabulario</h3><p class="vocab-count">${words.length} думи и изрази от Unidad ${current} с превод на български.</p></div><button class="secondary" id="vocabCards">Учи с флашкарти →</button></div><div class="vocab-grid">${words.map(w=>`<div class="vocab-item"><strong>${w[1]}</strong><span>${w[2]}</span></div>`).join("")}</div></section>`;
 $("#main").innerHTML=`<div class="sectionhead"><div><div class="unitnum">UNIDAD ${u.n}</div><h2>${u.title}</h2><p>${u.sub}</p></div><button class="secondary" id="done">${completed.includes(current)?"Преговорен ✓":"Отбележи като преговорен"}</button></div><div class="panel"><h3>Какво ще научиш</h3>${u.topics.map(x=>`<span class="chip">${x}</span>`).join("")}</div><div class="sectionhead"><div><h2>Граматика · Gramática</h2><p>Всяка тема е обяснена на български и на испански.</p></div></div>${grammarHtml}${vocabHtml}<div class="panel"><h3>Практика за Unidad ${current}</h3><p class="muted">Преговори речника на урока и реши краткия тест само върху темите от тази unidad.</p><div class="tabs"><button class="tab" id="unitCards">Флашкарти на урока (${unitCardsCount(current)})</button><button class="tab" id="unitQuiz">Тест на урока (${quiz.filter(q=>q.unit===current).length} въпроса)</button></div></div>`;
 $("#done").onclick=()=>{if(!completed.includes(current))completed.push(current);else completed=completed.filter(x=>x!==current);save();unit();nav()};
 const openVocabCards=()=>{cardUnit=current;cardIndex=0;revealed=false;shuffleCardDeck();view="cards";render()};
 $("#vocabCards").onclick=openVocabCards; $("#unitCards").onclick=openVocabCards;
 $("#unitQuiz").onclick=()=>{selectedTest=null;quizUnit=current;qIndex=0;answers={};view="quiz";render()};
}
function unitCardsCount(n){return vocab.filter(v=>v[0]===n).length}
function activeQuestions(){return selectedTest?selectedTest.questions:unitQuiz()}
function quizView(){
if(window.syncAppRoute)window.syncAppRoute();
if(quizUnit===null&&!selectedTest){
const tests=window.GENERAL_TESTS||[];
$("#main").innerHTML='<div class="sectionhead"><div><h2>Общи тестове A1</h2><p>Всеки тест включва материал от Unidad 0–8.</p></div></div><div class="unitgrid">'+tests.map(t=>'<button class="unitcard" data-test="'+t.id+'"><span class="unitnum">'+t.level+'</span><b>'+t.peppers+' '+t.title+'</b><small>'+t.desc+'</small><div style="margin-top:10px"><span class="chip">'+t.questions.length+' въпроса</span></div></button>').join("")+'</div><div class="panel" style="margin-top:14px"><h3>Кратък общ преговор</h3><p class="muted">Първоначалният смесен тест с 15 въпроса.</p><button class="action" id="legacyTest">Започни краткия тест →</button></div><div class="sectionhead"><div><h2>Тестове по уроци</h2><p>Избери конкретна Unidad.</p></div></div><div class="tabs">'+units.map((u,i)=>'<button class="tab" data-q-unit="'+i+'">Unidad '+i+'</button>').join("")+'</div>';
document.querySelectorAll("[data-test]").forEach(b=>b.onclick=()=>{selectedTest=tests.find(t=>t.id===b.dataset.test);qIndex=0;answers={};quizView()});
$("#legacyTest").onclick=()=>{selectedTest=null;quizUnit="all";qIndex=0;answers={};quizView()};
document.querySelectorAll("[data-q-unit]").forEach(b=>b.onclick=()=>{selectedTest=null;quizUnit=+b.dataset.qUnit;qIndex=0;answers={};quizView()});
return;
}
let qs=activeQuestions();if(quizUnit==="all")qs=quiz.filter(q=>q.unit===null);
if(!qs.length){$("#main").innerHTML='<div class="panel">Няма въпроси за този избор.</div>';return}
let q=qs[qIndex];
const level=selectedTest?'<span class="tag">'+selectedTest.peppers+' '+selectedTest.level+'</span>':'<span class="tag">'+(quizUnit===null?'Общ преговор':'Unidad '+quizUnit)+'</span>';
$("#main").innerHTML='<div class="sectionhead"><div><h2>'+(selectedTest?selectedTest.title:quizUnit==="all"?"Кратък общ преговор":"Тест · Práctica")+'</h2><p>'+(selectedTest?selectedTest.desc:quizUnit==="all"?"Смесени въпроси от ниво A1.":units[quizUnit].sub)+'</p></div>'+level+'</div><div class="sectionhead"><span class="tag">Въпрос '+(qIndex+1)+' / '+qs.length+'</span><button class="secondary" id="backTests">← Всички тестове</button></div><div class="panel"><div class="unitnum">PREGUNTA '+(qIndex+1)+'</div><div class="question">'+q.q+'</div>'+q.a.map((v,i)=>'<button class="option '+(answers[qIndex]===i?"selected":"")+'" data-answer="'+i+'">'+String.fromCharCode(65+i)+". "+v+"</button>").join("")+'<div style="display:flex;justify-content:space-between;gap:8px;margin-top:18px"><button class="secondary" id="prev" '+(qIndex===0?"disabled":"")+'>Назад</button><button class="action" id="next">'+(qIndex===qs.length-1?"Провери резултата":"Следващ въпрос →")+'</button></div><div id="feedback" style="margin-top:14px"></div></div>';
$("#backTests").onclick=()=>{selectedTest=null;quizUnit=null;qIndex=0;answers={};quizView()};
document.querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>{answers[qIndex]=+b.dataset.answer;quizView()});
$("#prev").onclick=()=>{qIndex=Math.max(0,qIndex-1);quizView()};
$("#next").onclick=()=>{if(answers[qIndex]===undefined){$("#feedback").textContent="Избери отговор, за да продължиш.";return}if(qIndex<qs.length-1){qIndex++;quizView()}else showResult()}
}
function showResult(){
let qs=activeQuestions();if(quizUnit==="all")qs=quiz.filter(q=>q.unit===null);
let score=qs.filter((q,i)=>answers[i]===q.c).length;
const pct=Math.round(score/qs.length*100);
const level=selectedTest?selectedTest.peppers:"";
$("#main").innerHTML='<div class="panel" style="text-align:center;padding:35px"><div class="unitnum">RESULTADO</div><div style="font-size:22px">'+level+'</div><h2 style="font-size:42px;margin:5px">'+score+"/"+qs.length+'</h2><p>'+pct+'% верни отговори</p><p class="muted">'+(pct>=90?"Блестящо! Отлично владеене на материала.":pct>=70?"Много добре! Още малко практика и си готов.":pct>=50?"Добра основа. Преговори обясненията по-долу.":"Време е за спокоен преговор — ще стане!")+'</p><button class="action" id="again">Повтори теста</button> <button class="secondary" id="backResult">Избери друг тест</button></div>'+qs.map((q,i)=>'<div class="panel"><b>'+(i+1)+". "+q.q+'</b><p style="color:'+(answers[i]===q.c?"var(--green)":"var(--red)")+'">'+(answers[i]===q.c?"Вярно ✓":"Невярно · Правилен отговор: "+q.a[q.c])+'</p><small class="muted">'+q.why+"</small></div>").join("");
$("#again").onclick=()=>{qIndex=0;answers={};quizView()};
$("#backResult").onclick=()=>{selectedTest=null;quizUnit=null;qIndex=0;answers={};quizView()};
}
function cardsView(){if(window.syncAppRoute)window.syncAppRoute();let deck=unitCards();if(!deck.length){$("#main").innerHTML='<div class="panel">Няма думи за този урок.</div>';return}if(cardIndex>=deck.length)cardIndex=0;let v=deck[cardIndex];$("#main").innerHTML='<div class="sectionhead"><div><h2>Флашкарти · Tarjetas</h2><p>'+(cardUnit===null?"Речник от всички уроци":"Unidad "+cardUnit+" · "+units[cardUnit].sub)+'</p></div><span class="tag">'+(cardIndex+1)+" / "+deck.length+'</span></div><div class="tabs"><button class="tab '+(cardUnit===null?"active":"")+'" id="allCards">Всички думи</button>'+units.map((u,i)=>'<button class="tab '+(cardUnit===i?"active":"")+'" data-card-unit="'+i+'">Unidad '+i+'</button>').join("")+'</div><div class="flash-scene"><div class="flash" id="flip" role="button" tabindex="0" aria-label="Обърни флашкартата"><div class="flash-inner '+(revealed?'is-flipped':'')+'"><div class="flash-face flash-front"><small>Español · Натисни, за да обърнеш</small><div class="big">'+v[1]+'</div><small>Испански</small></div><div class="flash-face flash-back"><small>Български</small><div class="big">'+v[2]+'</div><small>Натисни, за да върнеш</small></div></div></div></div><div style="display:flex;justify-content:space-between;gap:8px;margin:13px 0"><button class="secondary" id="known">✓ Знам думата</button><button class="action" id="nextCard">Следваща →</button></div><div class="panel"><b>Прогрес на речника</b><p class="muted">'+learned.length+" от "+vocab.length+' думи отбелязани като научени.</p><div class="progress" style="background:#eee"><i style="width:'+(learned.length/vocab.length*100)+'%;background:var(--green)"></i></div></div>';$("#allCards").onclick=()=>{cardUnit=null;cardIndex=0;revealed=false;shuffleCardDeck();cardsView()};document.querySelectorAll("[data-card-unit]").forEach(b=>b.onclick=()=>{cardUnit=+b.dataset.cardUnit;cardIndex=0;revealed=false;shuffleCardDeck();cardsView()});$("#flip").onclick=()=>{revealed=!revealed;cardsView()};$("#flip").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();revealed=!revealed;cardsView()}};$("#nextCard").onclick=()=>{cardIndex=(cardIndex+1)%deck.length;revealed=false;cardsView()};$("#known").onclick=()=>{if(!learned.includes(v[1]))learned.push(v[1]);save();cardIndex=(cardIndex+1)%deck.length;revealed=false;cardsView()}}
function progressView(){$("#main").innerHTML='<div class="sectionhead"><div><h2>Моят напредък</h2><p>Твоят напредък се пази в този браузър.</p></div></div><div class="unitgrid"><div class="panel"><div class="unitnum">УРОЦИ</div><h2>'+completed.length+'/9</h2><small class="muted">Преговорени уроци</small></div><div class="panel"><div class="unitnum">РЕЧНИК</div><h2>'+learned.length+"/"+vocab.length+'</h2><small class="muted">Научени думи</small></div><div class="panel"><div class="unitnum">НИВО</div><h2>A1</h2><small class="muted">Aula Internacional Plus 1</small></div></div><div class="panel"><h3>Уроци</h3>'+units.map((u,i)=>'<div style="display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid var(--line)"><span>'+i+" · "+u.title+'</span><span>'+(completed.includes(i)?"✓ Преговорен":"Не е отбелязан")+'</span></div>').join("")+'</div><button class="secondary" id="reset">Нулирай локалния напредък</button>';$("#reset").onclick=()=>{if(confirm("Сигурен ли си, че искаш да изтриеш напредъка в този браузър?")){completed=[];learned=[];save();progressView()}}}
render();

// URL routing with AngularJS ngRoute. Hash URLs keep the site deployable on GitHub Pages.
(function(){
  if(!window.angular) return;
  var app=angular.module('spanishApp',['ngRoute']);
  app.config(['$routeProvider',function($routeProvider){
    $routeProvider
      .when('/home',{template:'<span></span>'})
      .when('/unit/:unit',{template:'<span></span>'})
      .when('/flashcards',{template:'<span></span>'})
      .when('/flashcards/:unit',{template:'<span></span>'})
      .when('/tests',{template:'<span></span>'})
      .when('/tests/general/:testId',{template:'<span></span>'})
      .when('/tests/unit/:unit',{template:'<span></span>'})
      .when('/tests/quick',{template:'<span></span>'})
      .when('/progress',{template:'<span></span>'})
      .otherwise({redirectTo:'/home'});
  }]);
  app.run(['$rootScope','$location','$route',function($rootScope,$location,$route){
    var syncing=false;
    function applyPath(path){
      var parts=path.split('/').filter(Boolean);
      selectedTest=null; quizUnit=null;
      if(parts[0]==='unit' && parts[1]!==undefined){
        view='unit';current=Math.max(0,Math.min(units.length-1,Number(parts[1])));
      } else if(parts[0]==='flashcards'){
        view='cards';cardUnit=parts[1]===undefined?null:Number(parts[1]);cardIndex=0;revealed=false;shuffleCardDeck();
      } else if(parts[0]==='tests'){
        view='quiz';qIndex=0;answers={};
        if(parts[1]==='general'){
          selectedTest=(window.GENERAL_TESTS||[]).find(function(t){return t.id===parts[2]})||null;
        } else if(parts[1]==='unit'){quizUnit=Number(parts[2]);}
        else if(parts[1]==='quick'){quizUnit='all';}
      } else if(parts[0]==='progress'){view='progress';}
      else {view='home';}
      render();
    }
    $rootScope.$on('$routeChangeSuccess',function(){
      if(!syncing) applyPath($location.path());
    });
    window.syncAppRoute=function(){
      var path='/home';
      if(view==='unit') path='/unit/'+current;
      else if(view==='cards') path=cardUnit===null?'/flashcards':'/flashcards/'+cardUnit;
      else if(view==='progress') path='/progress';
      else if(view==='quiz'){
        if(selectedTest) path='/tests/general/'+selectedTest.id;
        else if(quizUnit==='all') path='/tests/quick';
        else if(quizUnit!==null) path='/tests/unit/'+quizUnit;
        else path='/tests';
      }
      if($location.path()!==path){
        syncing=true;
        $location.path(path);
        $rootScope.$evalAsync(function(){syncing=false;});
      }
    };
    if($location.path() && $location.path()!=='/home') applyPath($location.path());
  }]);
})();
