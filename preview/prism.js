// Prism — a small perspective renderer for the three rotatable models.
(() => {
  'use strict';
  const root=document.documentElement;
  if (root.dataset.design!=='prism') return;
  const fig=document.querySelector('.volume');
  const canvas=fig.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  if (!ctx || !window.ResizeObserver) return;
  fig.hidden=false;
  const note=document.createElement('div');
  note.className='lab-note';
  note.innerHTML='<h2>What changes when one neuron goes silent?</h2><p>Choose a dataset and train the network. Tap a neuron to mute it, then watch the boundary between the two classes shift.</p><button type="button">Expand playground ↗</button>';
  note.querySelector('button').onclick=()=>document.querySelector('.play-link').click();
  fig.after(note);
  const single=matchMedia('(max-width:930px)');
  function arrange(){
    if (single.matches) document.getElementById('name').after(fig);
    else document.querySelector('.intro').after(fig);
  }
  arrange();
  single.addEventListener?.('change',arrange);
  const buttons=[...fig.querySelectorAll('button')];
  const quiet=matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active), print');
  const {sin,cos,PI,floor,min,max,exp}=Math, tau=2*PI;
  const count=1000;
  const X=new Float32Array(count), Y=new Float32Array(count), Z=new Float32Array(count);
  const points=()=>new Float32Array(3*count);
  const forms=[points(),points(),points()], initial=points(), current=points();
  const widths=[.46,.68,.76,.59,.33], center=[-.21,-.1,.04,.12,.2];
  for (let i=0;i<count;i++) {
    const k=floor(i/200), j=i%200, u=j%25/25*tau;
    const r=widths[k]*(floor(j/25)+1)/8;
    forms[0].set([(k-2)*.515,center[k]+r*cos(u),r*sin(u)],i*3);
    const x=i%40/39*2-1,z=floor(i/40)/24*2-1;
    const wave=.68*exp(-3.4*(x*x+z*z))*cos(x*5+z*1.8)+.15*sin(z*5-x*2);
    forms[1].set([x*1.06,wave,z*.86],i*3);
    const a=i%100*tau/100, b=floor(i/100)*tau/10;
    const radius=.7+.31*cos(a*3)+.085*cos(b);
    forms[2].set([radius*cos(a*2),radius*sin(a*2),.39*sin(a*3)+.093*sin(b)],i*3);
  }
  let w,h,clock=0,mode=0,blend=1,visible=false,pending=0,alarm=0,previous=0;
  let yaw=-.47,pitch=.24,drag=null,homeYaw=yaw,homePitch=pitch;
  let night,ink,secondary,highlight;
  const isStill=()=>quiet.matches || root.hasAttribute('data-still');
  const busy=()=>document.querySelector('dialog[open],#run[data-running]');
  function tick(){
    clearTimeout(alarm);
    if (!pending && visible && !document.hidden) pending=requestAnimationFrame(paint);
  }
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w || !h)return;
    const ratio=min(devicePixelRatio||1,1.65,Math.sqrt(600000/(w*h)));
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    tick();
  }
  function palette(){
    night=root.dataset.theme==='dark';
    ink=night?'#60ebd3':'#006663';
    secondary=night?'#7cb9fd':'#2273c4';
    highlight=night?'#e7fffd':'#004748';
    tick();
  }
  function path(i,j){
    ctx.moveTo(X[i],Y[i]);
    ctx.lineTo(X[j],Y[j]);
  }
  function circle(x,y,r) {
    ctx.moveTo(x+r,y);
    ctx.arc(x,y,r,0,tau);
  }
  function glint(x,y,r,v) {
    ctx.fillStyle=ink;
    ctx.globalAlpha=v*.09;ctx.beginPath();circle(x,y,r*4);ctx.fill();
    ctx.globalAlpha=v*.27;ctx.beginPath();circle(x,y,r*2);ctx.fill();
    ctx.fillStyle=highlight;
    ctx.globalAlpha=v;ctx.beginPath();circle(x,y,r);ctx.fill();
  }
  // Edges and moving packets use identical endpoints in projected space.
  function network(weight) {
    const beat=clock*.88;
    for(let layer=0;layer<5;layer++) {
      const start=layer*200;
      ctx.strokeStyle=layer%2?secondary:ink;
      ctx.lineWidth=.9;
      ctx.globalAlpha=.4*weight;
      ctx.beginPath();
      for(let i=175;i<200;i++)path(i+start,start+(i===199?175:i+1));
      ctx.stroke();
      ctx.lineWidth=.57;
      ctx.globalAlpha=.23*weight;
      ctx.beginPath();
      for(let i=0;i<175;i++)path(i+start,i+25+start);
      ctx.stroke();
      if(layer===4) break;
      for(let j=0;j<3;j++){
        ctx.globalAlpha=(j?.105:.24)*weight;
        ctx.lineWidth=j?.55:.78;
        ctx.beginPath();
        for(let i=0;i<200;i+=j?4:8){
          const target=(i*31+7*j+layer*23)%200;
          path(start+i,start+200+target);
        }
        ctx.stroke();
      }
      ctx.lineWidth=1;
      for(let i=0;i<4;i++) {
        const phase=beat+i*.25-layer*.18;
        const f=phase-floor(phase);
        const a=start+8*((7*floor(phase)+11*i+25)%25);
        const b=start+200+(a*31+layer*23)%200;
        const x=X[a]+f*(X[b]-X[a]),y=Y[a]+f*(Y[b]-Y[a]);
        ctx.globalAlpha=.64*weight*sin(PI*f);
        const tail=min(.19,f);
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-tail*(X[b]-X[a]),y-tail*(Y[b]-Y[a]));ctx.stroke();
        glint(x,y,1.9,weight*sin(PI*f));
      }
    }
  }
  function paint(now) {
    pending=0;
    if(!w||!visible||document.hidden)return;
    const moving=!isStill()&&!busy();
    const dt=previous?min(.08,(now-previous)/1000):0;
    previous=now;
    if(moving) clock+=dt;
    const response=!moving||drag?1:1-exp(-10*dt);
    yaw+=(homeYaw-yaw)*response; pitch+=(homePitch-pitch)*response;
    const a=yaw+.145*sin(clock*.44), b=pitch+.075*sin(clock*.58);
    const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
    blend=moving?min(1,blend+dt*1.32):1;
    const f=blend*blend*(3-2*blend),target=forms[mode];
    let scale=min(.376*w,.463*h),extentX=0,extentY=0;
    ctx.clearRect(0,0,w,h);
    for (let i=0;i<count;i++) {
      const n=i*3;
      for (let j=n;j<n+3;j++) current[j]=initial[j]+(target[j]-initial[j])*f;
      const u=current[n],v=current[n+1]+(mode===1?.07*f*sin(clock+current[n+2]*6+u*3):0),z=current[n+2];
      const x=u*ca+z*sa, depth=z*ca-u*sa;
      const y=v*cb-depth*sb;
      Z[i]=depth*cb+v*sb;
      const mag=1/(1-Z[i]*.153);
      X[i]=mag*x;
      Y[i]=mag*y;
      extentX=max(extentX,Math.abs(X[i]));
      extentY=max(extentY,Math.abs(Y[i]));
    }
    // Keep the outermost points in view, including edge-on rotations and morphs.
    scale=min(scale,w*.47/extentX,h*.47/extentY);
    for(let i=0;i<count;i++){
      X[i]=w*.5+scale*X[i];
      Y[i]=h*.5-scale*Y[i];
    }
    ctx.globalCompositeOperation=night?'lighter':'source-over';
    if(mode===0)network(f);
    else {
      const stride=mode===1?40:100;
      ctx.globalAlpha=f*.38;
      ctx.lineWidth=.85;ctx.strokeStyle=ink;
      ctx.beginPath();
      for(let i=0;i<count;i++){
        if(i%stride!==stride-1)path(i,i+1);
        else if(mode===2)path(i,i+1-stride);
        if(i+stride<count)path(i,i+stride);
        else if(mode===2)path(i,i%stride);
      }
      ctx.stroke();
    }
    for(let g=0;g<4;g++){
      ctx.fillStyle=g===3?highlight:g===0?secondary:ink;
      ctx.globalAlpha=.35+.17*g;
      ctx.beginPath();
      for(let i=0;i<count;i++){
        if(min(3,max(0,floor(Z[i]*2+2)))!==g)continue;
        circle(X[i],Y[i],(.83+g*.25)*min(1,w/440));
      }
      ctx.fill();
    }
    for(let i=8;i<count;i+=41){
      glint(X[i],Y[i],1.4+min(w/700,1),.5+.4*sin(i+clock*1.7));
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(moving&&!drag)alarm=setTimeout(tick,blend<1||Math.abs(yaw-homeYaw)>.005?20:57);
  }
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    if(mode===i)return;
    initial.set(current);mode=i;blend=0;
    homePitch=[.24,.49,.31][mode];homeYaw=[-.47,-.32,.2][mode];
    buttons.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));
    tick();
  });
  const constrain=p=>max(-1.15,min(1.15,p));
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,a:yaw,b:pitch};
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    homeYaw=drag.a+(e.clientX-drag.x)*5/w;
    homePitch=constrain(drag.b+(e.clientY-drag.y)*3/h);
    tick();
  };
  canvas.onlostpointercapture=()=>{drag=null;tick()};
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')homeYaw+=e.key==='ArrowLeft'?-.18:.18;
    else homePitch=constrain(homePitch+(e.key==='ArrowUp'?-.12:.12));
    tick();
  };
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;tick()}).observe(canvas);
  new MutationObserver(palette).observe(root,{attributeFilter:['data-theme','data-still']});
  const resume=new MutationObserver(tick);
  for(const el of document.querySelectorAll('dialog,#run'))resume.observe(el,{attributeFilter:['open','data-running']});
  document.addEventListener('visibilitychange',tick);
  quiet.addEventListener?.('change',tick);
  palette();resize();
})();
