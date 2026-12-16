(() => {
 const search=document.getElementById('menu-search');
 const filter=document.getElementById('menu-filter');
 const sections=[...document.querySelectorAll('.menu-category')];
 const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const update=()=>{
  const terms=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
  let count=0;
  sections.forEach(section=>{
   let visible=0;
   const categoryMatches=!filter.value||section.dataset.type===filter.value;
   section.querySelectorAll('.menu-item').forEach(item=>{
    const text=normalize(section.querySelector('h2').textContent+' '+item.textContent);
    item.hidden=!categoryMatches||!terms.every(term=>text.includes(term));
    if(!item.hidden)visible++;
   });
   section.hidden=visible===0;
   count+=visible;
  });
  document.getElementById('no-results').hidden=count!==0;
  document.getElementById('search-status').textContent=search.value||filter.value?`${count} référence${count===1?'':'s'}`:'';
 };
 search.addEventListener('input',update);filter.addEventListener('change',update);
 document.querySelector('.menu-tools').addEventListener('submit',event=>event.preventDefault());
})();

// Enhance the native category selector with a menu in the site's palette.
(() => {
 const select=document.getElementById('menu-filter');
 if(!select)return;
 const wrapper=document.createElement('div');wrapper.className='category-picker';
 const trigger=document.createElement('button');trigger.type='button';trigger.className='category-trigger';
 trigger.id='category-trigger';trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','category-options');
 const panel=document.createElement('div');panel.id='category-options';panel.className='category-options';panel.setAttribute('role','listbox');panel.setAttribute('aria-label','Explorer la carte');panel.hidden=true;
 const choices=[...select.options].map(option=>{
  const button=document.createElement('button');button.type='button';button.className='category-option';button.setAttribute('role','option');button.dataset.value=option.value;button.textContent=option.textContent;panel.append(button);return button;
 });
 const sync=()=>{trigger.textContent=select.selectedOptions[0].textContent;choices.forEach(b=>b.setAttribute('aria-selected',String(b.dataset.value===select.value)));};
 const close=(focus=false)=>{panel.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus();};
 const open=()=>{panel.hidden=false;trigger.setAttribute('aria-expanded','true');(choices.find(b=>b.dataset.value===select.value)||choices[0]).focus();};
 trigger.addEventListener('click',()=>panel.hidden?open():close());
 trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open();}});
 choices.forEach((button,index)=>{
  button.addEventListener('click',()=>{select.value=button.dataset.value;select.dispatchEvent(new Event('change',{bubbles:true}));sync();close(true);});
  button.addEventListener('keydown',e=>{
   let next;
   if(e.key==='ArrowDown')next=(index+1)%choices.length;
   if(e.key==='ArrowUp')next=(index-1+choices.length)%choices.length;
   if(e.key==='Home')next=0;if(e.key==='End')next=choices.length-1;
   if(next!==undefined){e.preventDefault();choices[next].focus();}
   if(e.key==='Escape'){e.preventDefault();close(true);}
  });
 });
 document.addEventListener('click',e=>{if(!wrapper.contains(e.target))close();});
 wrapper.addEventListener('focusout',e=>{if(!wrapper.contains(e.relatedTarget))close();});
 select.after(wrapper);wrapper.append(trigger,panel);select.hidden=true;
 const label=document.querySelector('label[for="menu-filter"]');if(label)label.htmlFor=trigger.id;
 select.addEventListener('change',sync);sync();
})();
