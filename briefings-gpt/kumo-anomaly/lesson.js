const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const paths={
 book:'<path d="M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 external:'<path d="M13 4h7v7M20 4 10 14M10 5H4v15h15v-6"/>',
 pulse:'<path d="M1 12h5l3-9 5 18 3-9h6"/>',
 expand:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',
 check:'<circle cx="12" cy="12" r="9.5"/><path d="m7.7 12 3 3 5.9-6"/>',
 alert:'<path d="M10.4 4a1.85 1.85 0 0 1 3.2 0l8.3 14.3A1.8 1.8 0 0 1 20.3 21H3.7a1.8 1.8 0 0 1-1.6-2.7Z"/><path d="M12 9v5m0 3v.1"/>',
 bulb:'<path fill="#ffdc58" d="M8.5 16c0-3-3.5-3.4-3.5-8a7 7 0 0 1 14 0c0 4.6-3.5 5-3.5 8Z"/><path d="M9 19h6m-5 3h4M12 16v-5m-2-2 2 2 2-2"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'}
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const names=['氣體流量','腔體壓力','射頻功率'];
const reference=[
[31,34,30,38,43,39,47,41,48,53,51,63,74,70,66,58,55,59,47,45,50],
[29,30,27,34,39,36,44,39,43,50,46,59,68,65,60,55,52,56,44,42,45],
[51,46,49,58,54,59,53,61,56,57,63,58,62,59,61,55,58,53,57,50,55]];
const delta=[-2,3,-3,2,-2,3,-4,3,-2,2,-2,3,-2,2,-3,4,-2,3,-3,3,-2];
let drift=true;
const limit=$('#limit');
let scores=[];
function rebuild(measured) {
 const x=t=>14+(t-8)*29, y=v=>133-v*1.26;
 const point=(v,i)=>x(i)+','+y(v);
 const curve=(arr,a,b,color,dash='')=>'<polyline points="'+arr.map(point).slice(a,b+1).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>';
 const marker=(v,color)=>'<circle cx="130" cy="'+y(v)+'" r="5" fill="'+color+'" stroke="white" stroke-width="1.5"/><text x="130" text-anchor="middle" stroke="white" stroke-width="3" paint-order="stroke" y="'+(y(v)+(v<40?20:-11))+'" fill="'+color+'" font-weight="700">'+v+'</text>';
 const seen=measured[1],est=reference[1],blue='#1261ce',amber='#bd4b06',gray='#4e657f';
 const descriptions=['遮住一段壓力，保留前後讀值和氣體流量。','流量升高，模型依照學過的關係補出壓力走勢。','第 12 秒，實際讀值 '+seen[12]+'，模型估計 68，相差 '+Math.abs(68-seen[12])+'。'];
 $('#rebuild').innerHTML=['保留線索','補出壓力','對照原始讀值'].map((title,i)=>{
  const ends=curve(seen,8,9,blue)+'<circle cx="246" cy="'+y(seen[16])+'" r="3" fill="'+blue+'"/>';
  const flow=curve(measured[0],8,16,'#007b65');
  const shape=i===0?flow+ends+'<text x="130" y="112" fill="#52667a" text-anchor="middle">遮住的壓力</text>':(i===1?ends:curve(seen,8,16,blue))+curve(est,8,16,gray,'5 5')+(i===2&&drift?curve(seen,10,15,amber)+marker(seen[12],amber):'')+(i===2&&!drift?marker(seen[12],blue):marker(68,gray));
  const key='<div class="key">'+(i===0?'<span style="--c:#007b65">氣體流量</span>':'<span class="estimated" style="--c:#4e657f">估計壓力</span>')+'<span style="--c:'+(i===2&&drift?amber:blue)+'">實際壓力</span></div>';
  return '<div><b>'+title+'</b>'+key+'<svg viewBox="0 0 260 162" aria-hidden="true"><rect x="57.5" y="21" width="174" height="112" rx="4" fill="'+(i?'#f1f6fe':'#f2f5f8')+'"/><path d="M14 133H246M130 20V133" stroke="#abbfd6" stroke-dasharray="3 4"/>'+shape+'<g fill="#52667a" text-anchor="middle"><text x="22" y="153">8 秒</text><text x="130" y="153">12 秒</text><text x="238" y="153">16 秒</text></g></svg><p>'+descriptions[i]+'</p></div>'
 }).join('');
 $('#insight').textContent=drift?'流量上升時，模型估計壓力也會升高。實際壓力卻降到 24，兩條線在第 12 秒相差 44。':'實際壓力升到 70，和估計的 68 只差 2，兩條線幾乎重疊。';
}
function renderMachine(){
  const measured=reference.map((r,j)=>r.map((v,t)=>v+delta[t]*(j===1?-1:1)));
  if(drift) measured[1].splice(10,6,43,32,24,31,40,49);
  const losses=reference.map((r,j)=>Math.abs(measured[j][12]-r[12]));
  const score=losses.reduce((a,b)=>a+b)/3;
  const threshold=Number(limit.value);
  const flag=score>threshold;
  scores=reference[0].map((_,t)=>reference.reduce((sum,r,j)=>sum+Math.abs(measured[j][t]-r[t]),0)/3);
  const point=(v,i)=>i*20+','+(100-v);
  const line=(arr,stroke,more='')=>'<polyline points="'+arr.map(point).join(' ')+'" stroke="'+stroke+'" stroke-width="2.5" vector-effect="non-scaling-stroke" fill="none" stroke-linecap="round" stroke-linejoin="round" '+more+'/>';
  $('#signals').innerHTML=reference.map((r,j)=>{
    let band=j===1&&drift;
    return '<div class="trace"><span>'+names[j]+'</span><svg role="img" aria-label="第 12 秒，'+names[j]+'觀測 '+measured[j][12]+'，重建 '+r[12]+'" viewBox="0 0 400 100" preserveAspectRatio="none"><rect width="400" height="100" rx="7" fill="#f6faff"/>'+
      [20,50,80].map(y=>'<path d="M0 '+y+'h400" stroke="#d8e5f2" stroke-width="1"/>').join('')+
      '<rect x="200" width="100" height="100" fill="'+(drift?'#ffecd6':'#e1efff')+'" opacity=".77"/><path d="M240 0v100" stroke="'+(drift?'#d98033':'#2474d4')+'" stroke-width="1.5" stroke-dasharray="4 4"/>'+
      (band?'<polygon points="'+r.map(point).slice(10,16).concat(measured[j].map(point).slice(10,16).reverse()).join(' ')+'" fill="#ffd39e"/>':'')+
      line(r,'#687e98','stroke-dasharray="5 5"')+line(measured[j],'#1768d6')+
      (band?'<polyline points="'+measured[j].map(point).slice(10,16).join(' ')+'" fill="none" stroke="#df6105" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>':'')+
      '<ellipse cx="240" cy="'+(100-measured[j][12])+'" rx="5.6" ry="6.7" fill="'+(band?'#eb6404':'#1261ce')+'" stroke="white" stroke-width="2"/></svg></div>'
  }).join('')+'<div class="times"><span>0 秒</span><b>12 秒</b><span>20 秒</span></div>';
  $('#signals').classList.toggle('calm',!drift);
  $('#kumo').classList.toggle('normal',!flag);
  $('#state').innerHTML='<i>'+icon(flag?'alert':'check')+'</i>'+(flag?'建議覆核':'未觸發警報');
  $('#reason').textContent='分數 '+score+'，'+(flag?'高於':score===threshold?'等於':'低於')+'門檻 '+threshold+'。';
  $('#closing').textContent=drift?'第 12 秒的壓力跟預期差得很遠。要分清當時是切換了製程配方、感測器失準，還是真的出了故障，還得對照機台紀錄。':'第 12 秒的壓力和預期接近。這只能說明這三條訊號在當下的變化符合預期，機台其他部位仍可能有問題。';
  $('#takeaway').textContent=drift?'看第 12 秒的壓力曲線。實線降到 24，虛線升到 68，兩者相差 44。':'第 12 秒，壓力升到 70，和模型估計的 68 很接近。';
  $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mode)===+drift));
  rebuild(measured);
  updateDetail(measured,losses,score);
  runLab();
}
$$('[data-mode]').forEach(b=>b.onclick=()=>{drift=b.dataset.mode==='1';renderMachine()});
const modal=$('dialog'),plate=$('#visual'),home=plate.parentNode,zoom=$('#expand');
function zoomLabel(isOpen){zoom.title=isOpen?'關閉放大圖':'放大教學圖';zoom.setAttribute('aria-label',zoom.title);zoom.innerHTML='<i>'+icon(isOpen?'close':'expand')+'</i>'}
zoom.onclick=()=>{
 if(modal.open){modal.close();return}
 home.style.minHeight=home.offsetHeight+'px';
 $('#zoom').append(plate);zoomLabel(true);modal.showModal();modal.scrollTop=0;zoom.focus({preventScroll:true});
};
modal.onclose=()=>{home.prepend(plate);home.style.minHeight='';zoomLabel(false);zoom.focus({preventScroll:true})};
modal.onclick=e=>{if(e.target===modal)modal.close()};
renderMachine();
function updateDetail(measured,losses,score){
 $('#diff').innerHTML='<div class="drow head"><span>感測器</span><span>實際</span><span>估計</span><span>絕對差距</span></div>'+names.map((n,j)=>'<div class="drow"><b>'+n+'</b><span>'+measured[j][12]+'</span><span>'+reference[j][12]+'</span><div class="bar"><div><div style="width:'+losses[j]+'%"></div></div><b>'+losses[j]+'</b></div></div>').join('')+
 '<div class="math">平均絕對誤差 <b>（'+losses.join(' ＋ ')+'）÷ 3 ＝ '+score+'</b></div>';
 $('#explain').textContent=drift?'流量和功率各差 2，壓力差了 44。三項加起來是 48，除以 3 就得到 16。':'三項各差 2，平均就是 2。這一秒的讀值和估計值很接近。';
}
function runLab(){
 const val=Number(limit.value);$('#value').value=val;
 const actual=drift?[11,12,13]:[],alerts=scores.flatMap((s,t)=>s>val?[t]:[]);
 const hit=alerts.filter(t=>actual.includes(t)).length,fp=alerts.length-hit,miss=actual.length-hit;
 const w=Math.max(235,$('#graph').clientWidth),h=180,left=30,step=(w-left-14)/20,x=t=>left+t*step,y=v=>h-8*v;
 const label=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="#4c637f" font-size="13" text-anchor="'+anchor+'">'+t+'</text>';
 $('#eventkey').style.display=drift?'':'none';
 let svg='<svg viewBox="0 0 '+w+' 214" aria-hidden="true"><rect x="'+x(10.5)+'" y="20" width="'+step*3+'" height="160" fill="'+(drift?'#ffe6bf':'none')+'"/>';
 [0,5,10,15,20].forEach(i=>{svg+='<path d="M'+left+' '+y(i)+'H'+x(20)+'" stroke="#cfdeeb"/>'+label(left-9,y(i)+4,i,'end')+label(x(i),201,i)});
 svg+='<path d="M'+left+' '+y(val)+'H'+x(20)+'" stroke="#b24b0b" stroke-dasharray="6 4" stroke-width="2"/><polyline points="'+scores.map((v,i)=>x(i)+','+y(v)).join(' ')+'" stroke="#166ddd" stroke-width="2.8" fill="none" stroke-linejoin="round"/>';
 scores.forEach((v,i)=>{svg+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(v>val?5:3.3)+'" stroke="#1261ce" stroke-width="2" fill="'+(v>val?'#1261ce':'white')+'"><title>第 '+i+' 秒，分數 '+Number(v.toFixed(2))+'</title></circle>'});
 $('#graph').innerHTML=svg+label(x(12),y(scores[12])-11,scores[12])+'</svg>';
 $('#graph').setAttribute('aria-label','橫軸為第 0 至 20 秒，縱軸為分數。第 12 秒分數 '+scores[12]+'。門檻 '+val+'，標記 '+(alerts.length?alerts.join('、')+' 秒':'無'));
 $('#counts').innerHTML=['正確標記','誤報','漏報'].map((s,i)=>'<div>'+s+'<b>'+[hit,fp,miss][i]+' <small>個時間點</small></b></div>').join('');
 $('#response').textContent=!drift
  ? (fp?'這段全程正常。門檻太低，連日常波動都觸發警報，共誤報 '+fp+' 秒。':'這段全程正常，分數都沒有超過門檻。')
  : fp?'三秒異常都有標出，但另有 '+fp+' 秒正常波動也觸發了警報。'
  : miss===3?'最高分只有 16，沒有任何一秒超過門檻。整段異常都漏掉了。'
  : miss?'只有第 '+alerts.join('、')+' 秒超過門檻。漏掉 '+miss+' 秒，會低估這次異常持續的時間。'
  :'第 11、12、13 秒的分數約為 11、16、12.67，都高過門檻。第 14 秒降到約 8.67，警報解除。';
}
limit.oninput=renderMachine;
$('#reset').onclick=()=>{limit.value=10;renderMachine()};
new ResizeObserver(runLab).observe($('#graph'));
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
