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


(() => {
  const root = document.querySelector('#visual[data-teach="mechanism"]');
  if (!root || !root.querySelector('#df-draft')) return;
  const select = id => root.querySelector('#df-' + id);
  const words = ['明天', '早上', '九點', '在', '會議室', '見'];
  const alternatives = ['', '下午', '十點', '到', '辦公室', '等'];
  const presets = {early:1, late:3, all:6};
  const modes = root.querySelectorAll('[data-df-case]');
  const draft = select('draft');
  draft.innerHTML = words.map((word, i) => i
    ? '<button type="button" data-df-pos="'+(i+1)+'"></button>'
    : '<div class="df-anchor">明天</div>').join('');
  function render(firstMiss) {
    const accepted = firstMiss - 1;
    const skipped = 5 - firstMiss;
    root.dataset.accepted = accepted;
    modes.forEach(button => {
      const active = Object.keys(presets).find(k=>presets[k]===firstMiss);
      button.setAttribute('aria-pressed',String(button.dataset.dfCase === active));
    });
    const candidates = words.map((word,i) => i === firstMiss ? alternatives[i] : word);
    draft.querySelectorAll('button').forEach((button,j) => {
      const i = j + 1;
      button.textContent = candidates[i];
      button.setAttribute('aria-label','草稿第 '+i+' 格「'+candidates[i]+'」，設定為第一個錯誤');
      button.setAttribute('aria-pressed',String(i === firstMiss));
      button.className = i > firstMiss ? 'df-stale' : '';
    });
    select('verdict').innerHTML = words.map((word,i) => {
      const [kind,label] = i===0 ? ['anchor','起點'] : i<firstMiss ? ['keep','保留'] : i===firstMiss ? ['fix','改正'] : ['drop','捨棄'];
      return '<div class="df-'+kind+'"><span>'+word+'</span><small>'+label+'</small></div>';
    }).join('');
    select('count').textContent = accepted;
    select('reason').textContent = firstMiss===6
      ? '草稿通過 5 格，大模型在驗證時還能接寫 1 格，例如「。」。合計新增 6 個詞，起點「明天」不重複計算。'
      : '草稿第 '+firstMiss+' 格，大模型把「'+candidates[firstMiss]+'」改為「'+words[firstMiss]+'」。'+
        (skipped > 0 ? '後面 '+skipped+' 格驗證時用到了「'+candidates[firstMiss]+'」，改成「'+words[firstMiss]+'」後就要重算。' : '最後一格由大模型補上，前四格草稿都保留。');
    select('takeaway').textContent = firstMiss===6
      ? '大模型多寫的那一格，會成為下一輪的已知起點。'
      : skipped>0 ? '即使後面的字碰巧相同，只要前文變了，就不能沿用原來的驗證結果。' : '第一個錯誤越晚出現，這一輪能保留的草稿就越多。';
  }
  modes.forEach(button => button.addEventListener('click', () => render(presets[button.dataset.dfCase])));
  draft.querySelectorAll('button').forEach(button => button.addEventListener('click',()=> render(Number(button.dataset.dfPos)-1)));
  render(presets.late);
})();
const slider=$('#probability');
function probabilities(){
 const p=Number(slider.value),pct=p+'%';
 $('#pct').value=pct;
 $('#yes').textContent=$('#pYes').style.width=pct;
 $('#no').textContent=$('#pNo').style.width=(100-p)+'%';
 const pick=p===50?'兩個詞機率相同。':p>50?'小模型比較想填「在」。':'小模型比較想填「到」。';
 $('#feedback').textContent=pick+'正確詞「在」的機率是 '+pct+'，這格的損失為 '+(-Math.log(p/100)).toFixed(2)+'。給正確詞的機率越高，損失越小。';
}
slider.oninput=probabilities;probabilities();
const proposal=['明天','早上','九點','到','會議室','見'];
$('#prefix').innerHTML=proposal.map((w,i)=>i?'<button data-position="'+i+'">'+w+'</button>':'<span>明天</span>').join('');
function verify(n){
 const prefix=proposal.slice(0,n).join('');
 $$('#prefix>*').forEach((el,i)=>{
   el.className=i<n?'past':i===n?'hot':'future';
   if(i)el.setAttribute('aria-pressed',i===n);
 });
 $('#query').textContent='驗草稿第 '+n+' 格「'+proposal[n]+'」';
 $('#prefixText').textContent='這個位置只看原始要求和「'+prefix+'」。'+(n===3?'大模型選「在」，與草稿的「到」不同。':n<3?'大模型也選「'+proposal[n]+'」，可以保留。':'這一格的預測用到了「到」，因此需要重算。');
 $('#why').textContent=n<3?'這一格前面的草稿都正確，所以驗證所用的前文仍然有效。':n===3?'大模型改成「在」。後面各格用到的前文跟著變了。':'換成「'+prefix.replace('到','在')+'」以後，原來算出的下一詞機率已經不能直接沿用。';
}
$$('[data-position]').forEach(b=>b.onclick=()=>verify(Number(b.dataset.position)));
verify(4);
