// Hand-built geometry for the lesson. No trained model or network requests.
const Chair=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const parts=[];
 function part(x,y,z,w,h,d,r,material,lean=0,splay=0,variant='both'){
   parts.push({x,y,z,w,h,d,r,material,lean,splay,variant});
 }
 // Coordinates are local to the chair, +z faces the camera.
 for(const dir of [-1,1]){
   for(const f of [-1,1]){
     part(dir*21,20,f*19,4.6,40,4.6,1.3,'oak',-f*.1,-dir*.10);
     part(dir*23,.9,f*20.9,4.15,1.6,4.15,.65,'foot');
   }
   part(dir*19,37,0,4.7,6,39,1,'oak');
   part(dir*19,60,-18.5,4.1,45,4.4,1.05,'oak',-.108);
 }
 for(const f of [-1,1])part(0,37,f*17.5,40,6,4.7,1,'oak');
 part(0,40.4,0,51.4,3.1,46,1.5,'oak');
 part(0,45,0,52,8.2,47,3.7,'cloth');

 part(0,73,-20,51,27,8.5,4,'cloth',-.108);
 // The back assembly fits entirely behind the visible front panel.
 part(0,73,-24.2,46.2,21.8,2.7,1.3,'oak',-.108,0,'A');
 for(const y of [67.5,78.5]){
   part(0,y,-24.2-(y-73)*.108,45,4.3,3,1.25,'oak',-.108,0,'B');
   for(const side of [-1,1])part(side*18,y,-25.73-(y-73)*.108,1.55,1.55,.49,.24,'pin',0,0,'B');
 }
 const palette={oak:[199,139,82],cloth:[40,104,184],foot:[65,56,47],pin:[96,86,80],block:[104,167,228],plain:[196,211,229]};
 const unit=a=>{const len=Math.hypot(...a)||1;return a.map(k=>k/len)};
 const meshes={};
 function makeModel(variant){
   const points=[],faces=[];
   function surface(p,axis,side){
     const half=[p.w/2,p.h/2,p.d/2],u=(axis+1)%3,v=(axis+2)%3;
     const ramp=h=>[-h,-h+p.r*.3,-h+p.r*.61,-h+p.r,0,h-p.r,h-p.r*.61,h-p.r*.3,h];
     const us=ramp(half[u]),vs=ramp(half[v]),start=points.length;
     for(let j=0;j<vs.length;j++)for(let i=0;i<us.length;i++){
       const q=[0,0,0];q[axis]=half[axis]*side;q[u]=us[i];q[v]=vs[j];
       const center=q.map((a,k)=>clamp(a,p.r-half[k],half[k]-p.r));
       const n=unit(q.map((a,k)=>a-center[k]));
       const [x,y,z]=center.map((a,k)=>a+p.r*n[k]);
       const norm=unit([n[0],n[1]-n[0]*p.splay-n[2]*p.lean,n[2]]);
       points.push([x+p.x+y*p.splay,y+p.y,z+p.z+y*p.lean,...norm]);
       if(i&&j){
         const a=start+j*us.length+i;
         faces.push([a-10,a-9,a,p.material],[a-10,a,a-1,p.material]);
       }
     }
   }
   for(const p of parts)if(p.variant==='both'||variant===p.variant){
     for(let k=0;k<3;k++)for(const f of [-1,1])surface(p,k,f);
   }
   return {points,faces};
 }
 function blocks(){
   const points=[],faces=[],cells=new Set(),step=4;
   const key=(x,y,z)=>x+','+y+','+z;
   for(let i=-7;i<=7;i++)for(let j=0;j<22;j++)for(let k=-7;k<=7;k++){
     const x=i*step,y=(j+.5)*step,z=k*step;
     if(parts.some(p=>p.variant!=='B'&&p.material!=='foot'&&Math.abs(y-p.y)<=p.h/2&&Math.abs(x-p.x-(y-p.y)*p.splay)<=p.w/2+.95&&Math.abs(z-p.z-(y-p.y)*p.lean)<=p.d/2+.95))cells.add(key(i,j,k));
   }
   for(const cell of cells){
     const c=cell.split(',').map(Number);
     for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
       const n=[0,0,0];n[axis]=sign;
       if(cells.has(key(...c.map((a,k)=>a+n[k]))))continue;
       const start=points.length;
       for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
         const v=n.slice();v[(axis+1)%3]=i;v[(axis+2)%3]=j;
         points.push([...c.map((a,k)=>(a+v[k]*.5+(k===1?.5:0))*step),...n]);
       }
       faces.push([start,start+1,start+2,'block'],[start,start+2,start+3,'block']);
     }
   }
   return {points,faces};
 }
 function render(canvas,angle=0,mode='A',fast=false){
   const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
   const id=mode==='vox'?'vox':mode==='B'?'B':'A';
   const {points,faces}=meshes[id]??=(id==='vox'?blocks():makeModel(id));
   const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),tilt=.24,ct=Math.cos(tilt),st=Math.sin(tilt),scale=h/111;
   const project=(x,y,z)=>[w/2+scale*(x*c+z*s),h*.5-scale*((y-43)*ct-(z*c-x*s)*st),((y-43)*st+(z*c-x*s)*ct)];
   const proj=points.map(([x,y,z,nx,ny,nz])=>{
     let sx=nx*c+nz*s,sz=nz*c-nx*s;
     const l=Math.max(0,-.48*sx+.78*ny+.42*sz);
     const ao=clamp(1-Math.exp(-Math.abs(y-39)/6)*.15-(y<6?.1:0),.7,1);
     return [...project(x,y,z),(.69+.39*l+.12*ny+.07*sz)*ao,x,y,z];
   });
   const img=ctx.createImageData(w,h),pixel=img.data,depth=new Float32Array(w*h).fill(-1e4);
   for(const [ia,ib,ic,material] of faces){
     const A=proj[ia],B=proj[ib],C=proj[ic],x0=A[0],y0=A[1];
     const x1=B[0]-x0,y1=B[1]-y0,x2=C[0]-x0,y2=C[1]-y0,area=x1*y2-y1*x2;
     if(Math.abs(area)<.001)continue;
     const left=Math.max(0,Math.floor(Math.min(x0,B[0],C[0]))),right=Math.min(w-1,Math.ceil(Math.max(x0,B[0],C[0])));
     const top=Math.max(0,Math.floor(Math.min(y0,B[1],C[1]))),bottom=Math.min(h-1,Math.ceil(Math.max(y0,B[1],C[1])));
     const color=palette[mode==='plain'?'plain':material];
     for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
       const u=((x-x0)*y2-(y-y0)*x2)/area,v=((y-y0)*x1-(x-x0)*y1)/area,t=1-u-v;
       if(u<-.00001||v<-.00001||t<-.00001)continue;
       const idx=y*w+x,z=A[2]*t+B[2]*u+C[2]*v;
       if(z<=depth[idx])continue;
       depth[idx]=z;
       let light=t*A[3]+u*B[3]+v*C[3],grain=0;
       if(material==='block'){
         const edge=ib===ia+1?Math.min(t,v):Math.min(t,u);
         if(edge<.028)light*=.82;
       }else if(!fast&&mode!=='plain'){
         const X=A[4]*t+B[4]*u+C[4]*v,Y=A[5]*t+B[5]*u+C[5]*v,Z=A[6]*t+B[6]*u+C[6]*v;
         if(material==='oak'){
           const long=Y<34||Math.abs(X)>16&&Y>42&&Y<60;
           const g=long?X+Z+.17*Math.sin(Y*.35):Y+.14*Math.sin(X*.4)+.06*Z;
           grain=5*Math.sin(g*5)+3*Math.sin(g*13)+2*Math.sin(g*24);
         }
         if(material==='cloth')grain=(((x*18413+y*67891+x*y*1321)&255)/255-.5)*16+2*Math.sin((X+Y+Z)*12);
       }
       for(let k=0;k<3;k++)pixel[idx*4+k]=color[k]*light+grain;
       pixel[idx*4+3]=255;
     }
   }
   ctx.putImageData(img,0,0);
   ctx.save();ctx.globalCompositeOperation='destination-over';
   for(const x of [-23,23])for(const z of [-21,21]){
     const p=project(x,0,z);ctx.save();ctx.translate(p[0],p[1]);ctx.scale(1,.32);
     const g=ctx.createRadialGradient(0,0,0,0,0,scale*8);g.addColorStop(0,'#25385148');g.addColorStop(1,'#25385100');ctx.fillStyle=g;ctx.fillRect(-scale*8,-scale*8,scale*16,scale*16);ctx.restore();
   }
   ctx.restore();return img;
 }
 return {render};
})();
