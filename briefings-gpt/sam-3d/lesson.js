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
const modal=$('dialog'),plate=$('#visual'),home=plate.parentNode,zoom=$('#expand');
function zoomLabel(isOpen){zoom.title=isOpen?'關閉放大圖':'放大教學圖';zoom.setAttribute('aria-label',zoom.title);zoom.innerHTML='<i>'+icon(isOpen?'close':'expand')+'</i>'}
zoom.onclick=()=>{
 if(modal.open){modal.close();return}
 home.style.minHeight=home.offsetHeight+'px';
 $('#zoom').append(plate);zoomLabel(true);modal.showModal();modal.scrollTop=0;zoom.focus({preventScroll:true});
};
modal.onclose=()=>{home.prepend(plate);home.style.minHeight='';zoomLabel(false);zoom.focus({preventScroll:true})};
modal.onclick=e=>{if(e.target===modal)modal.close()};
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

room($('#scene'),'photo');
function selectMask(mode){
 const src=$('#field'),detail=$('#detail');
 room(src,mode);
 const ctx=detail.getContext('2d');
 ctx.drawImage(src,366,335,340,272,0,0,800,640);
 const g=src.getContext('2d');g.strokeStyle='#fff';g.lineWidth=7;g.strokeRect(366,335,340,272);
 g.strokeStyle='#b44502';g.lineWidth=4;g.setLineDash([13,8]);g.strokeRect(366,335,340,272);
 $('#maskNote').textContent={
   photo:'沿著橘框裡的右前腳往下看，椅腳在桌緣消失了。',
   mask:'藍綠色標出照片中看得到的椅子。色塊到桌面就停了，桌子後方的椅腳還需要推測。',
   binary:'白色只保留椅子的可見部分。右前腳下方是黑色，因為那些像素屬於桌子。'
 }[mode];
 $$('[data-mask]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mask===mode));
}
$$('[data-mask]').forEach(b=>b.onclick=()=>selectMask(b.dataset.mask));
selectMask('mask');
function model(canvas,angle,mode,fast){
 const w=fast?370:800;
 if(canvas.width!==w){canvas.width=w;canvas.height=.8*w}
 Chair.render(canvas,angle,mode,fast);
}
$$('[data-part]').forEach(canvas=>{
 const src=document.createElement('canvas');
 model(src,34,canvas.dataset.part,false);
 canvas.width=600;canvas.height=480;
 canvas.getContext('2d').drawImage(src,310,230,400,320,0,0,600,480);
});
function viewer(input,output,buttons,canvases,feedback){
 let raf,timer;
 const draw=fast=>{
   const angle=Number(input.value);
   canvases.forEach(([canvas,type])=>model(canvas,angle,type,fast));
   buttons.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.view??b.dataset.pair)===angle));
   output.value=angle+'°';input.setAttribute('aria-valuetext',angle+' 度');
   feedback(angle);
 };
 function change(fast=false){
   clearTimeout(timer);cancelAnimationFrame(raf);
   if(!fast){draw(false);return}
   raf=requestAnimationFrame(()=>draw(true));
   timer=setTimeout(()=>draw(false),150);
 }
 input.oninput=()=>change(true);input.onchange=()=>change();
 buttons.forEach(b=>b.onclick=()=>{input.value=b.dataset.view??b.dataset.pair;change()});
 for(const [canvas] of canvases){
   let start=null;
   canvas.onpointerdown=e=>{
     if(!e.isPrimary)return;
     canvas.setPointerCapture(e.pointerId);start=[e.clientX,Number(input.value)];
   };
   canvas.onpointermove=e=>{
     if(!start||!canvas.hasPointerCapture(e.pointerId))return;
     input.value=Math.round(start[1]+(e.clientX-start[0])*200/canvas.clientWidth);
     change(true);
   };
   canvas.onlostpointercapture=()=>{start=null;change()};
 }
 change();
}
viewer($('#angle'),$('#degrees'),$$('[data-view]'),[[$('#coarse'),'vox'],[$('#finish'),'A']],a=>{
 $('#insight').textContent=a===0?'原圖裡被桌子擋住的右前腳，在模型上已經補齊了。':a<65?'看畫面右邊的前腳。原圖只拍到上半截，模型把下半截也補了出來。':a<115?'從側面可以看出椅墊有多深、椅背往後斜多少。這些都是模型推估的形狀。':'照片沒拍到背後的木板。把模型轉過來，看到的是其中一種可能的結構。';
});
viewer($('#both'),$('#pairAngle'),$$('[data-pair]'),[[$('#backA'),'A'],[$('#backB'),'B']],a=>{
 $('#conclusion').textContent=a===0?'藍色軟墊完全遮住後面的木件。兩張椅子的正面影像一樣。':a<95?'椅子逐漸轉向側面，留意藍色軟墊後方的木件。':'左邊是一整片木板，右邊是兩根橫木。正面照片同時容許這兩種結構。';
});
