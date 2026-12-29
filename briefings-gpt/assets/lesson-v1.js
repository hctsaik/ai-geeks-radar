const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const paths={
 cube:'<path d="M12 2 2.5 7v10L12 22l9.5-5V7L12 2ZM2.5 7l9.5 5 9.5-5M12 12v10"/>',
 orbit:'<path d="M8 7C4.4 7.6 2 9 2 11s4.5 4.5 10 4.5S22 13.5 22 11c0-2-2-3.5-6-4M7 12l4.5 3.5L7 19"/>',
 book:'<path d="M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 external:'<path d="M13 4h7v7M20 4 10 14M10 5H4v15h15v-6"/>',
 expand:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',
 bulb:'<path fill="#ffdc58" d="M8.5 16c0-3-3.5-3.4-3.5-8a7 7 0 0 1 14 0c0 4.6-3.5 5-3.5 8Z"/><path d="M9 19h6m-5 3h4M12 16v-5m-2-2 2 2 2-2"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'}
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const links=$$('nav a');
function follow(){
 const a=links.filter(a=>$(a.hash).getBoundingClientRect().top<110).pop()||links[0];
 const current=window.innerHeight+scrollY>=document.documentElement.scrollHeight-3?links.at(-1):a;
 if(current.hasAttribute('aria-current'))return;
 links.forEach(l=>{l.classList.toggle('active',l===current);l.removeAttribute('aria-current')});
 current.setAttribute('aria-current','location');
 const row=current.parentElement;
 row.scrollLeft=current.offsetLeft-row.offsetLeft-(row.clientWidth-current.offsetWidth)/2;
}
addEventListener('scroll',follow,{passive:true});follow();


const controls = $$('.chooser button');
controls.forEach(button => button.addEventListener('click', () => {
  controls.forEach(item => {
    const active = item === button;
    item.setAttribute('aria-pressed', String(active));
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  });
}));
