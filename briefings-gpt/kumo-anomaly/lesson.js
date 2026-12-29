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
function renderMachine(){
  const measured=reference.map((r,j)=>r.map((v,t)=>v+delta[t]*(j===1?-1:1)));
  if(drift) measured[1].splice(10,6,43,32,24,31,40,49);
  const losses=reference.map((r,j)=>Math.abs(measured[j][12]-r[12]));
  const score=losses.reduce((a,b)=>a+b)/3;
  const flag=score>10;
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
  $('#reason').textContent='誤差 '+score+'，'+(flag?'高於':'低於')+'示意門檻 10。';
  $('#takeaway').textContent=flag?'第 12 秒，流量升高，壓力卻下降。先查這一秒的製程紀錄。':'第 12 秒，流量與壓力一起升高，三項讀值都接近重建值。';
  $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mode)===+drift));
  if($('#diff')) updateDetail(measured,losses,score);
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
 $('#diff').innerHTML='<div class="drow head"><span>感測器</span><span>觀測</span><span>重建</span><span>絕對差距</span></div>'+names.map((n,j)=>'<div class="drow"><b>'+n+'</b><span>'+measured[j][12]+'</span><span>'+reference[j][12]+'</span><div class="bar"><div><div style="width:'+losses[j]+'%"></div></div><b>'+losses[j]+'</b></div></div>').join('')+
 '<div class="math">平均絕對誤差 <b>（'+losses.join(' ＋ ')+'）÷ 3 ＝ '+score+'</b></div>';
 $('#explain').textContent=drift?'壓力的觀測值只有 24，模型重建為 68。光這一項就差了 44，拉高了整秒的分數。':'三項各差 2，平均仍是 2，未達示意警報門檻。';
}
const scores=reference[1].map((v,t)=>{
 const gap=t>=10&&t<=15?Math.abs(v-[43,32,24,31,40,49][t-10]):Math.abs(delta[t]);
 return (gap+2*Math.abs(delta[t]))/3;
});
const limit=$('#limit');
function runLab(){
 const val=Number(limit.value);$('#value').value=val;
 const actual=[11,12,13],alerts=scores.flatMap((s,t)=>s>val?[t]:[]);
 const hit=alerts.filter(t=>actual.includes(t)).length,fp=alerts.length-hit,miss=3-hit;
 const w=Math.max(235,$('#graph').clientWidth),h=180,left=30,step=(w-left-14)/20,x=t=>left+t*step,y=v=>h-8*v;
 const label=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" fill="#4c637f" font-size="13" text-anchor="'+anchor+'">'+t+'</text>';
 let svg='<svg viewBox="0 0 '+w+' 214" aria-hidden="true"><rect x="'+x(10.5)+'" y="20" width="'+step*3+'" height="160" fill="#ffe6bf"/>';
 [0,5,10,15,20].forEach(i=>{svg+='<path d="M'+left+' '+y(i)+'H'+x(20)+'" stroke="#cfdeeb"/>'+label(left-9,y(i)+4,i,'end')+label(x(i),201,i)});
 svg+='<path d="M'+left+' '+y(val)+'H'+x(20)+'" stroke="#b24b0b" stroke-dasharray="6 4" stroke-width="2"/><polyline points="'+scores.map((v,i)=>x(i)+','+y(v)).join(' ')+'" stroke="#166ddd" stroke-width="2.8" fill="none" stroke-linejoin="round"/>';
 scores.forEach((v,i)=>{svg+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(v>val?5:3.3)+'" stroke="#1261ce" stroke-width="2" fill="'+(v>val?'#1261ce':'white')+'"><title>第 '+i+' 秒，分數 '+Number(v.toFixed(2))+'</title></circle>'});
 $('#graph').innerHTML=svg+label(x(12),y(16)-11,'16')+'</svg>';
 $('#graph').setAttribute('aria-label','橫軸為第 0 至 20 秒，縱軸為分數。第 11 至 13 秒分別為 11、16、以及約 12.67。門檻 '+val+'，標記 '+(alerts.length?alerts.join('、')+' 秒':'無'));
 $('#counts').innerHTML=['抓到','誤報','漏報'].map((s,i)=>'<div>'+s+'<b>'+[hit,fp,miss][i]+' <small>個時間點</small></b></div>').join('');
 $('#response').textContent=fp?'三個異常點都抓到了，但還要多查 '+fp+' 個正常點。試著調高門檻，看看何時能排除第 14 秒。':miss===3?'連最高分 16 都沒有超過門檻，整段異常都被漏掉了。':miss?'只有第 '+alerts.join('、')+' 秒超過門檻。漏掉 '+miss+' 個異常點，可能低估受影響的時間。':'第 11 到 13 秒都被標記，第 14 秒已排除。這只說明本次回放的結果。';
}
limit.oninput=runLab;
$('#reset').onclick=()=>{limit.value=10;runLab()};
new ResizeObserver(runLab).observe($('#graph'));
runLab();
const form=$('#test'),answer=$('#answer'),why=$('#why');
form.oninput=()=>{why.setCustomValidity('');answer.hidden=true};
form.onsubmit=e=>{
 e.preventDefault();
 if(!why.value.trim()){why.setCustomValidity('請先寫下你的判斷理由。');why.reportValidity();return}
 const plan=Number(new FormData(form).get('plan'));
 answer.innerHTML='<b>'+['可以先守住已知風險。','適合先讓模型並行試跑。','先別讓舊門檻直接控制新機。'][plan]+'</b><p>'+[
 '如果現在沒人能覆核，先補事件紀錄很合理。但單看安全上限，轉速與流量的關係變了仍可能被漏掉。',
 '這樣能保留安全上限，又有機會發現兩條曲線的關係改變。新機一週的正常資料還不足以驗證漏報率。',
 '新機的正常流量可能已經改變，舊門檻可能頻繁誤停，也可能漏報。應先並行記錄，取得已知事件並驗證後再決定用途。'][plan]+'</p><p><b>對照你的理由</b>　有沒有提到對齊轉速、流量與負載，保留每秒分數和標記，並讓值班人員核對實際事件？如果只收集到正常時段，可以先估算覆核量，仍然無法知道會漏掉幾次故障。</p>';
 answer.hidden=false;answer.scrollIntoView({block:'nearest'});
};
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
