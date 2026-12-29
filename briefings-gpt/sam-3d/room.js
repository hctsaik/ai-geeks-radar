// All input views share the same orthographic camera, scene and occlusion.
function room(canvas,mode){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const mask=mode==='mask';
 ctx.save();ctx.scale(w/400,h/320);

 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function ellipse(x,y,a,b,c,angle=0){ctx.beginPath();ctx.ellipse(x,y,a,b,angle,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
 function poly(v,c){ctx.beginPath();v.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill()}
 function grad(x,y,u,v,colors){let g=ctx.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
 rect(0,0,400,320,grad(0,0,400,260,['#d7e0e1','#faf7f1','#e2e2df']));
 poly([[105,0],[186,0],[54,231],[-27,231]],'#ffffff52');
 poly([[203,0],[244,0],[112,231],[71,231]],'#ffffff52');
 rect(0,212,400,17,'#f7f6f1');rect(0,228,400,92,grad(0,228,0,320,['#b59777','#e1c8a7','#f2dac0']));
 for(let i=0;i<6;i++)rect(0,228+i*19,400,.85,'#ac886855');
 for(let i=-4;i<=4;i++)poly([[200+i*52,228],[201+i*52,228],[201+i*96,320],[200+i*96,320]],'#97765c45');
 // Framed print, plant, rug and soft floor shadows.
 ctx.shadowColor='#3d302f44';ctx.shadowBlur=10;ctx.shadowOffsetY=3;rect(295,-20,88,120,'#947555');ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 rect(298,-20,82,117,'#fffefa');rect(306,-12,66,100,'#e9e0cd');
 ellipse(344,28,17,17,'#ce8155');poly([[306,58],[328,36],[372,69],[372,88],[306,88]],'#668989');
 poly([[306,76],[350,55],[372,64],[372,88],[306,88]],'#375873');
 ellipse(198,271,165,35,'#836f5650');ellipse(198,270,166,34,'#f0eade');ellipse(198,270,158,31,'#d5d1c3');ellipse(198,270,155,30,'#f2eee6');
 ctx.save();ctx.shadowColor='#4f46395f';ctx.shadowBlur=22;ellipse(191,267,82,13,'#554b4130');ctx.restore();
 ellipse(43,239,44,7,'#5a503931');
 for(const [x,y,d] of [[12,70,-.5],[65,61,.38],[82,94,.8],[18,108,-.8],[54,100,.4],[5,135,-1.15],[85,135,1],[45,46,-.1],[40,125,-.2],[69,153,.75],[27,147,-.85]]){
   ctx.beginPath();ctx.moveTo(43,200);ctx.quadraticCurveTo(48,y+45,x,y);ctx.strokeStyle='#55664a';ctx.lineWidth=2;ctx.stroke();
   ctx.save();ctx.translate(x,y);ctx.rotate(d);let g=grad(-13,0,13,0,['#355441','#658459','#8a9d6d']);ctx.fillStyle=g;
   ctx.beginPath();ctx.moveTo(0,23);ctx.bezierCurveTo(-16,13,-14,-11,0,-31);ctx.bezierCurveTo(14,-9,16,9,0,23);ctx.fill();
   ctx.strokeStyle='#bace9b70';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,22);ctx.lineTo(0,-25);ctx.stroke();ctx.restore();
 }
 poly([[12,178],[75,178],[67,238],[22,238]],grad(12,0,75,0,['#a5957b','#eadcca','#fff9ef','#c6b6a1']));ellipse(44,179,32,6,'#e5d9c7');ellipse(44,179,27,4,'#544635');
 const temp=document.createElement('canvas');temp.width=w;temp.height=h;
 const raw=Chair.render(temp,0);
 if(mode==='binary'){
   rect(0,0,400,320,'#000000');
   for(let i=0;i<raw.data.length;i+=4)if(raw.data[i+3])raw.data[i]=raw.data[i+1]=raw.data[i+2]=255;
   temp.getContext('2d').putImageData(raw,0,0);
 }else if(mask){
   const ink=temp.getContext('2d');ink.putImageData(raw,0,0);ink.globalCompositeOperation='source-atop';ink.fillStyle='#00ce9cb3';ink.fillRect(0,0,w,h);
   ctx.save();ctx.shadowBlur=2;ctx.shadowColor='#035c52';
   for(let j=0;j<8;j++)ctx.drawImage(temp,2*Math.cos(j*Math.PI/4),2*Math.sin(j*Math.PI/4),400,320);
   ctx.restore();
 }
 ctx.drawImage(temp,0,0,400,320);
 // The desk is closer to the camera and occludes the right front leg.
 ctx.translate(-6,48);
 const black=mode==='binary'?'#000000':null;
 rect(253,201,160,119,black||grad(253,0,400,0,['#8a5a35','#b28159','#d7ab82']));
 rect(264,213,150,107,black||grad(264,213,264,318,['#936343','#d8aa7c']));
 rect(261,260,159,2,black||'#845d42');
 poly([[240,195],[268,168],[414,168],[414,195]],black||'#ebc69e');
 rect(240,195,174,11,black||'#ca9360');
 for(let i=0;i<3;i++){
   const x=285+4*i,y=179-i*8;
   rect(x,y,82,8,black||['#324c5c','#d8a15a','#f3efe8'][i]);
   rect(x+4,y+1,76,5,black||'#f1ebd8');
 }
 ctx.restore();
}
