// A teaching model, not SAM 3D weights. One linear velocity predictor at each
// time for each cell type. Regress on the current scalar and the backrest flag.
(()=>{
 const $=s=>document.querySelector(s);
 room($('#example'),'mask');
 function phase(learn){
   document.querySelectorAll('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',learn===(b.dataset.phase==='learn')));
   Chair.render($('#supervision'),35,learn?'A':'vox');
   $('#superTitle').textContent=learn?'已知的 3D 答案':'模型生成的候選形狀';
   $('#superLabel').textContent=learn?'可以核對椅腳延伸到哪裡':'沒有原物的 3D 答案可以核對';
   $('#supervision').setAttribute('aria-label',$('#superTitle').textContent);
   $('#phaseNote').textContent=learn?'訓練時有答案。比較預測和目標的差距，用誤差調整模型權重。':'使用時權重固定。模型反覆修改這張椅子的形狀和擺放參數，沒有拿到標準答案。';
 }
 document.querySelectorAll('[data-phase]').forEach(b=>b.onclick=()=>phase(b.dataset.phase==='learn'));
 phase(true);
 let seed=344;
 function uniform(){seed=seed*16807%2147483647;return seed/2147483647}
 function noise(){return Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform())}
 const count=8;
 function fit(t,targets){
   const groups=targets.map(goal=>Array.from({length:36},()=>{
     const z=noise();
     return [(1-t)*z+t*goal,goal-z];
   }));
   const means=groups.map(rows=>[0,1].map(k=>rows.reduce((s,r)=>s+r[k],0)/rows.length));
   let cov=0,variance=0;
   groups.forEach((rows,k)=>rows.forEach(([x,y])=>{
     cov+=(x-means[k][0])*(y-means[k][1]);variance+=(x-means[k][0])**2;
   }));
   const slope=cov/variance;
   const bias=means.map(([x,y])=>y-slope*x);
   return (x,c)=>slope*x+bias[c];
 }
 const weights=[[-1,-1],[1,1],[-1,1]].map(pair=>Array.from({length:count},(_,i)=>fit(i/count,pair)));
 const cells=[];
 for(let x=-5;x<=5;x++)for(let y=0;y<=14;y++)for(let z=-4;z<=4;z++){
   const base=(y>=6&&y<=7&&Math.abs(x)<=4&&Math.abs(z)<=3)||(y<6&&Math.abs(x)===4&&Math.abs(z)===3);
   const back=z===-3&&((y>=10&&y<=14&&Math.abs(x)<=4)||(y>=8&&Math.abs(x)===3));
   const focus=x===0&&y===12&&z===-3;
   const X=280+24*x+16*z,Y=225-21*(y-7)+5*z-3*x;
   const initial=focus?-.6:noise();
   const predict=weights[base?1:back?2:0];
   const paths=[0,1].map(c=>{
     const path=[initial];
     for(let i=0;i<count;i++)path.push(path[i]+predict[i](path[i],c)/count);
     return path;
   });
   cells.push({X,Y,depth:z*3-x*2+y,paths,focus});
 }
 cells.sort((a,b)=>a.depth-b.depth);
 const probe=cells.find(c=>c.focus);
 let condition=1;
 function paint(canvas,n){
   const g=canvas.getContext('2d');g.clearRect(0,0,560,448);
   for(const c of cells){
     const x=c.X,y=c.Y,v=c.paths[condition][n];
     const f=Math.min(1,Math.max(0,(v+1)/2));
     if(f<.035)continue;
     g.fillStyle='rgba(17,98,184,'+(f**3*.92)+')';
     const d=3+f*10;
     g.beginPath();g.roundRect(x-d,y-d,d*2,d*2,3);g.fill();
   }
   g.lineWidth=10;g.strokeStyle='white';g.strokeRect(probe.X-19,probe.Y-19,38,38);
   g.lineWidth=6;g.strokeStyle='#da5900';g.strokeRect(probe.X-19,probe.Y-19,38,38);
 }
 const step=$('#step');
 function show(){
   const n=Number(step.value);
   paint($('#startNoise'),0);paint($('#flowNow'),n);paint($('#flowEnd'),count);
   $('#stepLabel').textContent='第 '+n+' / 8 步';
   $('#endLabel').textContent=condition?'有靠背的椅子':'無靠背的凳子';
   $('#next').textContent=n===8?'再看一次':'下一步';
   step.setAttribute('aria-valuetext','第 '+n+' 步，共 8 步');
   const path=probe.paths[condition];
   const value=x=>Number(x.toFixed(2)).toLocaleString('en',{maximumFractionDigits:2,minimumFractionDigits:2,signDisplay:'exceptZero'});
   $('#trace').textContent=n===8?'最後為 '+value(path[n])+'，'+(condition?'實心':'空白'):'目前 '+value(path[n])+'，下一步 '+value(path[n+1]);
   $('#flowText').textContent='橘框起點都是 −0.60。'+(condition?'有靠背時，這一格往實心的 +1 移動。':'無靠背時，這一格往空白的 −1 移動。')+'下方的座面和四隻腳在兩種條件下都會出現。';
 }
 document.querySelectorAll('[data-condition]').forEach(b=>b.onclick=()=>{
   condition=Number(b.dataset.condition);
   document.querySelectorAll('[data-condition]').forEach(o=>o.setAttribute('aria-pressed',o===b));show();
 });
 $('#restart').onclick=()=>{step.value=0;show()};
 $('#next').onclick=()=>{step.value=(Number(step.value)+1)%9;show()};
 step.oninput=show;show();
})();
