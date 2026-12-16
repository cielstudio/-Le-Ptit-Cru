const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('#navigation');
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);toggle.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Ouvrir le menu');}));
document.querySelectorAll('[data-dialog]').forEach(button=>button.addEventListener('click',()=>document.getElementById(button.dataset.dialog).showModal()));
document.querySelectorAll('dialog').forEach(dialog=>{dialog.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});});

const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !motionPreference.matches) {
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting)entry.target.classList.add('in-view');
  else {
   const rect=entry.target.getBoundingClientRect();
   if(rect.bottom<0||rect.top>window.innerHeight)entry.target.classList.remove('in-view');
  }
 }),{threshold:0.08,rootMargin:'0px 0px -7% 0px'});
 document.querySelectorAll('main section').forEach((section,sectionIndex)=>{
  const direction=sectionIndex%3;
  section.querySelectorAll('h2,h3,p,.photo-stack,.wine-images figure,.atelier-intro>img,.past-event>img,.people-grid article>img,.claire-crop,.craft-collage,.gift-visual,.visit-details').forEach(element=>{
   if(element.closest('.aroma-game,.review-stage,.gift-visual')||element.parentElement.closest('.reveal'))return;
   element.classList.add('reveal');
   element.style.setProperty('--entry-x',direction===0?'-38px':direction===1?'38px':'0px');
   element.style.setProperty('--entry-y',direction===2?'-26px':'12px');
   if(element.matches('h2,h3')){
    element.classList.add('flow-heading');
    const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    let wordIndex=0;
    nodes.forEach(node=>{
     const fragment=document.createDocumentFragment();
     node.textContent.split(/(\s+)/).forEach(part=>{
      if(!part)return;
      if(/^\s+$/.test(part))fragment.append(document.createTextNode(part));
      else{const span=document.createElement('span');span.className='flow-word';span.textContent=part;span.style.setProperty('--word-delay',Math.min(wordIndex++*75,525)+'ms');fragment.append(span);}
     });
     node.replaceWith(fragment);
    });
   }
   observer.observe(element);
  });
 });
 motionPreference.addEventListener('change',()=>{if(motionPreference.matches){document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in-view'));observer.disconnect();}});
}

const slides=Array.from(document.querySelectorAll('.review-slide'));

const floatingBooking=document.querySelector('.floating-booking');
if(floatingBooking){
 const updateWineLevel=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;const progress=max>0?Math.min(1,window.scrollY/max):0;const fill=18+progress*24;const wine=floatingBooking.querySelector('.wine-fill');if(wine){wine.setAttribute('y',(68-fill).toFixed(1));wine.setAttribute('height',fill.toFixed(1));}};
 updateWineLevel();window.addEventListener('scroll',updateWineLevel,{passive:true});window.addEventListener('resize',updateWineLevel);
}

// Booking links open Zenchef directly.


const aromaGame=document.querySelector('.aroma-game');
if(aromaGame){
 const questionPool=[
  ['Pourquoi fait-on tourner le vin dans le verre ?',['Pour libérer ses arômes','Pour le refroidir','Pour changer sa couleur'],0,'Le mouvement aide les arômes à se révéler.'],
  ['Quel arôme évoque souvent un vin élevé en fût de chêne ?',['Le citron vert','La vanille','La menthe fraîche'],1,'Le chêne peut apporter des notes de vanille et d’épices.'],
  ['Les tanins donnent surtout une sensation…',['Sucrée','Pétillante','Asséchante'],2,'Cette sensation rappelle parfois celle d’un thé bien infusé.'],
  ['À quelle température sert-on généralement un rosé ?',['Très chaud','Bien frais','Glacé comme un sorbet'],1,'Le rosé s’apprécie frais, sans être glacé.'],
  ['Quel verre convient le mieux à un vin rouge ?',['Un verre large','Une flûte étroite','Un gobelet'],0,'Un verre large permet au vin de s’ouvrir.'],
  ['Que signifie un vin “sec” ?',['Peu sucré','Très alcoolisé','Servi sans verre'],0,'Un vin sec contient peu de sucres résiduels.'],
  ['Quel fruit retrouve-t-on souvent dans un vin blanc vif ?',['La pomme','La banane plantain','La noix de coco'],0,'La pomme et les agrumes sont fréquents dans les blancs vifs.'],
  ['Lequel est un cépage rouge ?',['Chardonnay','Pinot noir','Sauvignon blanc'],1,'Le Pinot noir est un cépage rouge.'],
  ['Que fait-on avant de goûter un vin ?',['On l’observe','On ajoute du sucre','On le secoue fort'],0,'La robe donne déjà des indices sur le vin.'],
  ['Une bulle fine est typique de…',['Un vin effervescent','Un vin doux naturel','Un vin orange'],0,'Les vins effervescents sont animés par leurs bulles.'],
  ['Quel accord fonctionne souvent avec un fromage ?',['Un vin adapté à son intensité','Uniquement de l’eau','Toujours un vin très tannique'],0,'L’accord dépend du caractère du fromage.'],
  ['Que signifie “millésime” ?',['L’année de récolte','Le nom du verre','La température de service'],0,'Le millésime correspond à l’année de récolte des raisins.'],
  ['Le nez d’un vin désigne…',['Ses arômes','Son degré d’acidité uniquement','La forme de sa bouteille'],0,'Le nez rassemble les arômes perçus.'],
  ['Quel plat accompagne bien un vin blanc frais ?',['Des fruits de mer','Un dessert au chocolat noir','Une soupe très épicée uniquement'],0,'Les blancs frais aiment souvent les produits de la mer.'],
  ['Que signifie “à emporter” à la cave ?',['Choisir une bouteille pour chez soi','Boire au comptoir uniquement','Servir le vin chaud'],0,'La cave vous permet de prolonger la découverte chez vous.'],
  ['Quel goût indique souvent l’acidité ?',['Une sensation vive et fraîche','Une sensation farineuse','Une sensation fumée'],0,'L’acidité donne de la fraîcheur au vin.'],
  ['Pourquoi laisse-t-on parfois reposer un vin ?',['Pour le laisser s’ouvrir','Pour le rendre pétillant','Pour changer son cépage'],0,'Le repos peut aider les arômes à s’exprimer.'],
  ['Quel élément influence le goût du vin ?',['Le sol et le climat','La couleur de l’étiquette seulement','La forme de la table'],0,'Le terroir réunit notamment le sol et le climat.'],
  ['Un vin moelleux est généralement…',['Légèrement à nettement sucré','Toujours rouge','Sans alcool'],0,'Moelleux décrit une douceur perceptible en bouche.'],
  ['La finale d’un vin, c’est…',['La sensation qui reste après l’avoir goûté','Le bouchon','Le premier parfum'],0,'La finale est la longueur et la sensation persistante.']
 ].map(([question,choices,answer,note])=>({question,choices,answer,note}));
 let sessionQuestions=[],questionIndex=0;
 const question=aromaGame.querySelector('#aroma-question'),choices=aromaGame.querySelector('.aroma-choices'),answer=aromaGame.querySelector('.aroma-answer'),next=aromaGame.querySelector('.aroma-next');
 function renderQuestion(){
  const q=sessionQuestions[questionIndex];question.textContent=q.question;choices.replaceChildren();answer.textContent='';next.hidden=true;
  aromaGame.querySelector('.aroma-count').textContent=(questionIndex+1)+' / 3';
  q.choices.forEach((text,index)=>{
   const button=document.createElement('button');button.type='button';button.textContent=text;button.className='aroma-choice';
   button.addEventListener('click',()=>{
    if(choices.dataset.answered==='true')return;
    choices.dataset.answered='true';
    choices.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-disabled','true');if(i===q.answer)b.classList.add('correct');});
    answer.textContent=(index===q.answer?'Bien vu ! ':'À découvrir : ')+q.note;next.hidden=false;
    next.innerHTML=questionIndex===sessionQuestions.length-1?'Rejouer avec 3 nouvelles questions<svg class="arr" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 6.2A4.4 4.4 0 1 1 8.9 2.8"/><path d="M9.4 0.9v2.5H6.9"/></svg>':'La question suivante<svg class="arr" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 10L10 2M3.5 2H10v6.5"/></svg>';
   });
   choices.append(button);
  });
  choices.dataset.answered='false';
 }
 next.addEventListener('click',()=>{if(questionIndex===sessionQuestions.length-1){const remaining=questionPool.filter(q=>!sessionQuestions.includes(q));sessionQuestions=remaining.sort(()=>Math.random()-.5).slice(0,3);questionIndex=0;}else questionIndex++;renderQuestion();choices.querySelector('button').focus();});
 sessionQuestions=questionPool.slice().sort(()=>Math.random()-.5).slice(0,3);
 renderQuestion();
}

/* staggered rise-in for cards, nav links, FAQ rows, photos, team */
(function(){
 if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target);setTimeout(()=>e.target.style.setProperty('--stagger','0s'),2200);}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 const groups=['.experience-nav a','.brand-pillars-grid a','.menu-gallery figure','.lunch-actions','.wine-bottom','.atelier-links','.faq-list details','.people-grid article','.gift-copy .button,.gift-note','.private form,.event-call','.footer-details>*,.footer-links a'];
 groups.forEach(sel=>{document.querySelectorAll(sel).forEach((el,i)=>{
  const sib=Array.from(el.parentElement.children).indexOf(el);
  el.classList.add('rise');el.style.setProperty('--stagger',Math.min(sib,6)*0.11+'s');io.observe(el);
 });});
})();

/* reviews carousel: dots follow the swipe, dots are clickable, gentle autoplay */
(function(){
 const track=document.querySelector('.review-slides'),dots=Array.from(document.querySelectorAll('.review-dots button'));
 if(!track||!dots.length)return;
 const cards=Array.from(track.children);
 let current=0,timer=null,paused=false;
 const maxScroll=()=>track.scrollWidth-track.clientWidth;
 function activeIndex(){
  if(track.scrollLeft>=maxScroll()-4)return cards.length-1;
  let best=0,d=1e9;cards.forEach((c,i)=>{const x=Math.abs(c.offsetLeft-track.offsetLeft-track.scrollLeft);if(x<d){d=x;best=i;}});return best;
 }
 function setActive(i){current=i;dots.forEach((b,k)=>{b.classList.toggle('active',k===i);b.setAttribute('aria-selected',String(k===i));});}
 function goTo(i){i=(i+cards.length)%cards.length;const left=Math.min(cards[i].offsetLeft-track.offsetLeft,maxScroll());track.scrollTo({left,behavior:'smooth'});setActive(i);}
 let ticking=false;
 track.addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;setActive(activeIndex());});},{passive:true});
 dots.forEach((b,i)=>b.addEventListener('click',()=>{goTo(i);restart();}));
 // mouse drag (touch already swipes natively)
 let down=false,startX=0,startL=0;
 track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;down=true;startX=e.clientX;startL=track.scrollLeft;track.classList.add('dragging');paused=true;});
 window.addEventListener('pointermove',e=>{if(!down)return;track.scrollLeft=startL-(e.clientX-startX);});
 window.addEventListener('pointerup',()=>{if(!down)return;down=false;track.classList.remove('dragging');const i=activeIndex();goTo(i);paused=false;restart();});
 // autoplay (off with reduced motion, paused on hover/focus/touch/offscreen)
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let visible=false;
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;},{threshold:.3}).observe(track);
 function restart(){clearInterval(timer);if(reduce)return;timer=setInterval(()=>{if(!paused&&visible&&!document.hidden)goTo(current+1);},5200);}
 ['mouseenter','focusin','touchstart'].forEach(ev=>track.addEventListener(ev,()=>{paused=true;},{passive:true}));
 ['mouseleave','focusout'].forEach(ev=>track.addEventListener(ev,()=>{paused=false;}));
 track.addEventListener('touchend',()=>{setTimeout(()=>{paused=false;restart();},4000);},{passive:true});
 setActive(0);restart();
})();

(function(){
 var s=[].slice.call(document.querySelectorAll('.hero-slides img'));if(s.length<2)return;
 var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(rm)return;
 var i=0,vis=true,t;
 function next(){if(!vis||document.hidden)return;var n=(i+1)%s.length,im=s[n];
  var go=function(){s[i].classList.remove('on');im.classList.add('on');i=n;};
  if(im.complete&&im.naturalWidth)go();else{im.loading='eager';im.addEventListener('load',go,{once:true});}}
 t=setInterval(next,3400);
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(document.querySelector('.hero'));
 setTimeout(function(){s.forEach(function(im){im.loading='eager';});},2500);
})();

/* Formulaire privatisation : e-mail propre (objet + corps lisibles) */
(function(){
  var f=document.querySelector('.event-form');
  if(!f)return;
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var g=function(n){var el=f.elements[n];return el?el.value.trim():''};
    var subject='Demande de privatisation – Le P’tit Cru';
    var body='Bonjour,\r\n\r\nJe souhaite privatiser le P’tit Cru.\r\n\r\n'+
      'Nom : '+g('Nom')+'\r\nE-mail : '+g('Email')+'\r\n\r\n'+
      'Mon projet :\r\n'+g('Message')+'\r\n\r\nMerci de me recontacter.\r\n\r\nCordialement,\r\n'+g('Nom');
    window.location.href='mailto:lpc.annecy@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  });
})();
