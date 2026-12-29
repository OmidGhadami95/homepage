// Each drawing is a set of original pen paths, with nib pressure sampled along its length.
(() => {
 'use strict';
 const designs=[{"viewBox":[26,5,355,242],"strokes":[{"d":"M 166 55 C 156 21 99 58 68 108 C 29 172 59 202 115 166 C 167 133 218 27 170 23 C 137 20 94 79 103 98 C 110 113 148 105 190 78 C 205 68 214 61 222 51","widths":[0.99,2.24,4.4,9,13,16,17,16,11,5,2.64,2.18,1.99,1.86,1.86,2.3,3.22,3.4,2.42,1.99,1.74,1.74,2.3,2.88,2.11,1.74,1.86,1.24]},{"d":"M 293 87 C 322 83 357 26 319 26 C 258 26 155 144 190 174 C 218 198 270 143 299 107 C 284 133 258 190 231 212 C 202 236 164 225 179 206 C 197 184 284 213 332 175 C 353 159 360 144 365 133","widths":[9.3,3.8,2.18,1.74,1.86,1.74,1.86,3,6,11,15,18,18,13,6,2.88,2.11,1.99,1.99,2.24,3.5,9,14,16,15,10,5,2.64,2.13,2.05,1.86,1.99,2.11,2.76,2.3,1.99,1.74,1.74,0.75]},{"d":"M 257 115 C 287 94 316 117 345 95","widths":[0.86,2.18,3.1,4.1,4.4,3.6,2.53,0.75]}],"name":"Copperplate","duration":2190,"ink":"#eee8dc","highlight":"#ffdb97","glint":[299,107],"slant":0,"weight":1},{"viewBox":[0,0,408,216],"strokes":[{"d":"M 21 104 C 47 52 122 7 148 37 C 177 70 102 192 69 169 C 44 151 86 40 135 28 C 170 19 164 73 225 43","widths":[0.15,1.6,2.1,1.8,2,3.6,4.7,4.1,3.5,3,2.3,1.9,1.9,2.3,3.2,4.8,4.5,2.8,2.3,1.9,1.6,2.2,1.7,0.15]},{"d":"M 272 57 C 278 47 310 12 282 16 C 250 20 166 107 183 142 C 199 174 270 100 261 98 C 247 95 209 117 241 109 C 282 99 346 80 384 93","widths":[0.2,2.8,2.7,1.9,2.4,3.9,5.9,6,4.7,3.3,2.6,1.9,1.6,2,2.5,3.9,4.2,3.3,2.1,1.6,2.1,2.9,3.3,2.9,2,1.8,0.2]},{"d":"M 284 79 C 285 116 133 249 96 194 C 75 167 266 149 350 158","widths":[0.3,3.3,4.8,4.1,3.5,3.2,2.4,2.1,2,1.8,1.6,1.8,2.1,2.3,1.9,1.8,1.5,1.2,0.1]}],"name":"Autograph","duration":1730,"ink":"#ddf4ee","highlight":"#8affdf","glint":[272,101],"slant":0,"weight":1.19},{"viewBox":[0,0,352,190],"strokes":[{"d":"M118 70 C134 42 129 26 109 27 C73 29 25 88 21 130 C19 167 56 172 97 135 C135 101 165 30 123 22 C107 19 85 34 90 45 C97 61 146 56 201 28","widths":[1.0,2.29,4.19,5.99,7.0,6.86,6.0,4.89,4.0,3.34,2.69,2.2,2.0,2.12,2.5,3.12,4.0,5.22,6.75,8.41,10.0,11.55,13.12,14.64,16.0,17.23,18.38,19.33,20.0,20.45,20.69,20.59,20.0,18.77,17.0,14.98,13.0,10.93,8.69,6.6,5.0,4.03,3.5,3.22,3.0,2.84,2.81,2.88,3.0,3.16,3.38,3.66,4.0,4.45,5.0,5.55,6.0,6.32,6.56,6.77,7.0,7.27,7.56,7.82,8.0,8.12,8.19,8.16,8.0,7.66,7.19,6.62,6.0,5.27,4.44,3.63,3.0,2.54,2.19,1.99,2.0,2.27,2.75,3.36,4.0,4.7,5.5,6.3,7.0,7.69,8.38,8.88,9.0,8.62,7.88,6.94,6.0,5.0,3.88,2.81,2.0,1.52,1.25,1.11,1]},{"d":"M253 79 C277 62 293 19 264 18 C224 17 163 81 156 128 C149 178 206 170 264 95 C242 148 220 191 197 178 C176 165 236 141 304 130","widths":[0.6,1.38,2.49,3.75,5.0,6.35,7.84,9.16,10.0,10.27,10.12,9.67,9.0,7.96,6.56,5.13,4.0,3.22,2.62,2.22,2.0,2.02,2.25,2.61,3.0,3.34,3.69,4.2,5.0,6.24,7.81,9.48,11.0,12.34,13.62,14.84,16.0,17.16,18.31,19.3,20.0,20.45,20.69,20.59,20.0,18.77,17.0,14.98,13.0,10.93,8.69,6.6,5.0,4.03,3.5,3.22,3.0,2.86,2.88,2.95,3.0,3.0,3.0,3.0,3.0,3.0,3.0,3.0,3.0,2.98,2.94,2.93,3.0,3.13,3.31,3.59,4.0,4.54,5.19,5.99,7.0,8.34,9.94,11.57,13.0,14.28,15.5,16.47,17.0,16.99,16.56,15.85,15.0,13.96,12.69,11.32,10.0,8.69,7.35,6.08,5.0,4.13,3.41,2.84,2.4,2.16,2.1,2.09,2.0,1.78,1.51,1.24,1.0,0.81,0.64,0.5,0.4]},{"d":"M205 108 C232 97 307 79 339 93","widths":[1.0,1.95,3.31,4.77,6.0,6.98,7.88,8.58,9.0,9.05,8.81,8.41,8.0,7.55,7.0,6.45,6.0,5.7,5.5,5.3,5.0,4.55,4.0,3.45,3.0,2.69,2.48,2.27,2.0,1.6,1.14,0.7,0.4]}],"name":"Brush","duration":1920,"ink":"#c8dff2","highlight":"#b9daff","glint":[257,97],"slant":0.19,"weight":0.98}];
 const {min,max,hypot,round,sin,cos,PI}=Math;
 const clamp=t=>max(0,min(1,t));
 const ease=v=>{const t=clamp(v);return t*t*(3-2*t)};
 const mix=(a,b,u)=>a+(b-a)*u;
 const isStudy=document.body.classList.contains('studies');
 const selected=Number(new URLSearchParams(location.search).get('style'));
 const style=[1,2,3].includes(selected)?selected:1;
 const reduced=matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active), print');
 const root=document.documentElement;
 const still=()=>reduced.matches || root.hasAttribute('data-still');
 const model=designs[style-1];
 if(!isStudy)document.title='Omid Ghadami · '+model.name;

 // Smooth the hand-sampled widths, including the fine lifts at the end of strokes.
 function pressure(samples,f) {
   const u=f*(samples.length-1),i=Math.floor(u),v=u-i;
   const a=samples[max(i-1,0)],b=samples[i],c=samples[min(i+1,samples.length-1)],d=samples[min(i+2,samples.length-1)];
   return max(.08,b+v*.5*((c-a)+v*((2*a-5*b+4*c-d)+v*(3*(b-c)+d-a))));
 }
 // Our drawings contain a single move followed by cubic Béziers. Flatten
 // them once and build an arc-length table, so the pen speed is independent
 // of the spacing of the control points and of layout/viewport changes.
 function flatten(stroke,slant,center){
   const coordinates=stroke.d.match(/-?[0-9.]+/g).map(Number);
   let x=coordinates[0],y=coordinates[1],length=0;
   const table=[[x,y,0]];
   const cubic=(a,b,c,d,t,u)=>u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d;
   for(let i=2;i<coordinates.length;i+=6){
     const [a,b,c,d,e,f]=coordinates.slice(i,i+6);
     const x0=x,y0=y;
     for(let j=1;j<=96;j++){
       const t=j/96,u=1-t;
       const X=cubic(x0,a,c,e,t,u),Y=cubic(y0,b,d,f,t,u);
       length+=hypot(X-x,Y-y);
       x=X;y=Y;
       table.push([x,y,length]);
     }
   }
   const n=max(40,Math.ceil(length*1.3)),points=[];
   for(let i=0,j=1;i<=n;i++){
     const pos=i*length/n;
     while(j<table.length-1 && table[j][2]<pos)j++;
     const a=table[j-1],b=table[j],u=(pos-a[2])/(b[2]-a[2]||1);
     const Y=mix(a[1],b[1],u);
     points.push([mix(a[0],b[0],u)+slant*(Y-center),Y]);
   }
   return {points,length,n};
 }
 function sample(stroke,design,scale,header) {
   if(!stroke.geometry)stroke.geometry=flatten(stroke,design.slant,design.viewBox[3]*.5);
   const {points,length,n}=stroke.geometry,ribbon=[];
   for(let i=0;i<=n;i++){
     const a=points[max(0,i-1)],b=points[min(n,i+1)];
     const dx=b[0]-a[0],dy=b[1]-a[1];
     const natural=pressure(stroke.widths,i/n)*design.weight;
     const minimum=(header?1.13:.92)/scale;
     const width=max(natural,minimum*min(1,(i+1)*.2,(n-i+1)*.2))+(header ? .41/scale : 0);
     const k=.5*width/max(.001,hypot(dx,dy));
     const [x,y]=points[i];
     ribbon.push([x-dy*k,y+dx*k,x+dy*k,y-dx*k,x,y,width*.5]);
   }
   return {ribbon,length};
 }
 function strokePath(ctx,stroke,amount){
   const points=stroke.ribbon;
   const end=round((points.length-1)*amount);
   if(end<1)return;
   ctx.beginPath();
   ctx.moveTo(points[0][0],points[0][1]);
   for(let i=1;i<=end;i++)ctx.lineTo(points[i][0],points[i][1]);
   for(let i=end;i>=0;i--)ctx.lineTo(points[i][2],points[i][3]);
   ctx.closePath();ctx.fill();
   for(const i of [0,end]){
     const p=points[i];
     ctx.beginPath();ctx.arc(p[4],p[5],p[6],0,2*PI);ctx.fill();
   }
 }
 function glint(ctx,x,y,r,tone){
   if(r<.01)return;
   const light=ctx.createRadialGradient(x,y,0,x,y,1.75*r);
   light.addColorStop(0,'#ffffffd9');light.addColorStop(.26,tone+'69');light.addColorStop(1,tone+'00');
   ctx.fillStyle=light;ctx.fillRect(x-r*2.1,y-r*2.1,4.2*r,4.2*r);
   ctx.fillStyle='#fff';ctx.beginPath();
   ctx.moveTo(x,y-r);
   for(const sign of [1,-1]){
     ctx.quadraticCurveTo(x,y-sign*r*.09,x+sign*r*.8,y);
     ctx.quadraticCurveTo(x,y+sign*r*.09,x,y+sign*r);
   }
   ctx.fill();
 }
 const header=document.querySelector('.ink-header');
 const items=[...document.querySelectorAll('canvas[data-signature]')];
 const pictures=new Map();
 // Recompute the ribbon only on layout changes. Keep the drawing independent of pointer input.
 function fit(canvas) {
   const d=designs[Number(canvas.dataset.signature || style)-1];
   const {width:w,height:h}=canvas.getBoundingClientRect();
   if(!w||!h)return;
   const ratio=min(max(devicePixelRatio||1,1.5),3);
   canvas.width=round(w*ratio);canvas.height=round(h*ratio);
   const ctx=canvas.getContext('2d');
   if(!ctx)return;
   const [x,y,W,H]=d.viewBox;
   const scale=min(w/W,h/H);
   const pen=d.strokes.map(s=>sample(s,d,scale,canvas===header));
   const total=pen.reduce((sum,s)=>sum+s.length**.83,0);
   let start=0;
   for(const stroke of pen){
     stroke.start=start;
     stroke.lengthMs=(d.duration-(pen.length-1)*72)*stroke.length**.83/total;
     start+=stroke.lengthMs+72;
   }
   const dx=w/2-(x+W*.5)*scale,dy=h/2-(y+H*.5)*scale;
   pictures.set(canvas,{d,ctx,w,h,pen,dx,dy,scale});
   ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
 }
 function paint(canvas,now,fixed=false) {
   const pic=pictures.get(canvas);
   if(!pic)return;
   const {ctx,d,w,h,pen,scale,dx,dy}=pic;
   const t=now-280;
   const shine=(t-d.duration-310)/690;
   const fade=(t-d.duration-1430)/800;
   ctx.clearRect(0,0,w,h);
   if(!fixed && (fade>=1||t<=0))return;
   ctx.save();
   ctx.translate(dx,dy);
   ctx.scale(scale,scale);
   ctx.fillStyle=canvas===header ? getComputedStyle(canvas).color : d.ink;
   for(const s of pen){
     const u=fixed ? 1 : clamp((t-s.start)/s.lengthMs);
     // Acceleration, a free central sweep and a short deceleration at each lift.
     strokePath(ctx,s,u-.52*sin(u*PI*2)/(PI*2));
   }
   if(!fixed && shine>0 && shine<1){
     const [X,Y,W,H]=d.viewBox;
     const cx=X+W*(shine*1.58-.29);
     const [gx,gy]=d.glint;
     const x=gx+d.slant*(gy-H*.5);
     // A single, narrow reflection is clipped to the existing ink.
     ctx.save();ctx.globalCompositeOperation='source-atop';
     const band=ctx.createLinearGradient(cx-W*.17,gy,cx+W*.17,gy+W*.065);
     for(const [stop,tint] of [[0,'00'],[.28,'bd'],[.48,'ff'],[.62,'d8'],[1,'00']])
       band.addColorStop(stop,stop===.48?'#fff':d.highlight+tint);
     ctx.fillStyle=band;ctx.fillRect(X-10,Y-10,W+20,H+20);ctx.restore();
     const glimmer=clamp(1-Math.abs(cx-x)/(.32*W));
     glint(ctx,x,gy,ease(glimmer)*W*.055,d.highlight);
   }
   if(!fixed && fade>0){
     ctx.globalCompositeOperation='destination-in';
     ctx.fillStyle='rgba(0,0,0,'+(1-ease(fade))+')';
     ctx.fillRect(-dx/scale,-dy/scale,w/scale,h/scale);
   }
   ctx.restore();
 }
 // The comparison repeats with a blank beat. Each full-page option writes
 // just once and rearms only after the signature has left the viewport.
 const cycle=5650, end=280+model.duration+2230;
 let frame=0,last=0,time=0,entered=false;
 function stop(){
   if(frame)cancelAnimationFrame(frame);
   frame=last=0;
 }
 function render(){
   for(const canvas of items) paint(canvas,time,still());
 }
 function tick(now){
   frame=0;
   if(!entered||document.hidden||still())return;
   if(last)time+=min(110,now-last);
   last=now;
   if(isStudy)time%=cycle;
   render();
   if(isStudy||time<end)frame=requestAnimationFrame(tick);
 }
 function check(){
   if(document.hidden){stop();return;}
   const box=items[0].getBoundingClientRect();
   const visible=Math.min(innerHeight,box.bottom)-Math.max(0,box.top);
   if(!isStudy && visible<=0){
     entered=false;time=0;stop();render();return;
   }
   if(!entered && (isStudy || visible>=box.height*.91)){
     entered=true;time=0;last=0;
   }
   if(!entered)return;
   if(still()){stop();render();return}
   if(!frame && (isStudy||time<end))frame=requestAnimationFrame(tick);
 }
 function layout(){
   for(const canvas of items)fit(canvas);
   if(header){fit(header);paint(header,0,true)}
   render();check();
 }
 const observer=new ResizeObserver(layout);
 for(const canvas of items)observer.observe(canvas);
 if(header)observer.observe(header);
 if(!isStudy){
   new IntersectionObserver(check,{threshold:[0,.5,.91,1]}).observe(items[0]);
   new MutationObserver(()=>{
     if(header)paint(header,0,true);
     if(!still() && time>=end){render();return}
     check();
   }).observe(root,{attributes:true,attributeFilter:['data-theme','data-still']});
 }
 document.addEventListener('visibilitychange',check);
 window.addEventListener('pageshow',check);
 window.addEventListener('pagehide',stop);
 window.addEventListener('load',check);
 reduced.addEventListener?.('change',layout);
 document.fonts.ready.then(layout);
 layout();
})();
