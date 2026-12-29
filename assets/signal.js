// A single continuous drawing, driven by page position rather than elapsed time.
(() => {
  'use strict';
  const canvas = document.getElementById('signal-scene');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.ResizeObserver) return;
  const root = document.documentElement;
  const header = document.querySelector('header');
  const sections = [...document.querySelectorAll('main > section, #contact')];
  const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const {sin, cos, PI, min, max, floor} = Math;
  const tau = PI * 2;
  const mix = (a,b,t) => a + (b-a)*t;
  const clamp = v => max(0,min(1,v));
  const ease = t => t*t*(3-2*t);
  let width, height, dpr, end, frames, dark, bounds, protection;
  let layoutDirty = true, pending = false, last = -1;

  function rect(el) {
    const r = el.getBoundingClientRect();
    return {x:r.left, y:r.top + scrollY, w:r.width, h:r.height};
  }

  function measure() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return false;
    // Bound fill cost and memory on retina phones and ultrawide monitors.
    dpr = min(devicePixelRatio || 1, 1.5, Math.sqrt(1850000/(width*height)));
    const w = Math.round(width*dpr), h = Math.round(height*dpr);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    ctx.setTransform(w/width,0,0,h/height,0,0);
    dark = root.dataset.theme === 'dark';
    end = max(0,root.scrollHeight-root.clientHeight);
    bounds = sections.map(rect);
    const bar = header.offsetHeight;
    const intro = rect(document.querySelector('.intro'));
    const identity = rect(document.querySelector('.identity'));
    const wide = width>930, phone = width<=620;
    const margin = bounds[0].w*.05;
    const rail = rect(document.querySelector('.track h3'));
    const [home, research, papers, projects, experience, footer] = bounds;
    const y = box => box.y-bar;
    const mid = bar + .43*(height-bar);
    const head = sections.map(s => rect(s.querySelector('h1,h2')));
    const title = i => min(mid,head[i].y-y(bounds[i])+head[i].h/2);
    const small = phone ? min(235,width*.55) : min(350,width*.39);
    const large = min(480,width*.39,height*.66);
    const edge = width - margin*.45;
    const heroX = intro.x + intro.w*(wide ? .78 : .83);
    const heroY = min(height*.65,identity.y + identity.h*.39);
    const heroSize = min(intro.w*(phone ? .36 : .52),wide ? 282 : 234, height*.45);
    const finishX = phone ? .76 : .725;
    const finishArea = rect(document.querySelector('.end'));
    const finishY = wide ? footer.y-end+footer.h*.46 : finishArea.y-end-(width<540 ? 32 : 62);
    const markSize = wide ? min(394,width*.31,footer.h*.91) : width<540 ? 110 : min(218,width*.36);
    // Stops use actual document measurements. Filtered lists, changed fonts and
    // open disclosures all change the length of the corresponding scene.
    frames = [];
    function key(at, shape, x, y, size) {
      frames.push({at,shape,x,y,size});
    }
    key(0,0,heroX,heroY,heroSize);
    key(.42*y(research),.34,wide ? intro.x+intro.w*.93 : edge,mid,small);
    key(y(research),1,width*(phone ? .88 : .54),title(1),phone ? small : large*.69);
    key(y(research)+research.h*.48,1.55,edge,mid,small);
    key(y(papers),2,width*(phone ? .86 : .595),title(2)+19,phone ? small : large*1.13);
    key(y(papers)+papers.h*.45,2.21,phone ? edge : width*.102,mid,small*1.12);
    key(y(papers)+papers.h*.72,2.66,phone ? edge : width*.14,mid,small);
    key(y(projects),3,width*(phone ? .9 : .562),title(3),phone ? small : large*.79);
    key(y(projects)+projects.h*.46,3.28,edge,mid,small*1.27);
    key(y(experience),4,width*(phone ? .84 : .66),title(4),phone ? small : large*.699);
    const room = max(0,end-y(experience));
    key(y(experience)+room*.38,4.07,width>850 ? rail.x+rail.w*.4 : edge,mid,small*.97);
    key(y(experience)+room*.65,4.25,width>850 ? rail.x+rail.w*.55 : edge,mid,small*1.06);
    frames = frames.filter(f => f.at<end-1);
    key(end,5,width*finishX,finishY,markSize);
    protection = masks();
    layoutDirty = false;
    return true;
  }

  function locate(y) {
    let i=1;
    while (i<frames.length-1 && y>frames[i].at) i++;
    const a=frames[i-1] || frames[0], b=frames[i] || a;
    const t=clamp((y-a.at)/max(1,b.at-a.at)), f=ease(t);
    // Smooth translation, with a small, steady component to the morph so the
    // drawing also changes during long stretches of reading.
    return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),size:mix(a.size,b.size,f),
      shape:mix(a.shape,b.shape,mix(t,f,.54))};
  }

  // The same 40 strands form a lens, feature planes, token attention,
  // a neural graph, a latent surface and finally the owner's initials.
  const rows=40, steps=48;
  function point(stage,j,t,phase,xyz) {
    let x, y, z = 0;
    const u=t-.5, a=t*tau;
    switch (stage) {
      case 0: {
        if (j<12) {
          const side=j%2 ? -1 : 1, k=floor(j/2);
          x=u;
          y=side*(.167+.012*k)*sin(PI*t) + .013*sin(a);
          z=.05*cos(a);
        } else {
          const r=.063+(j-12)*.0048;
          const angle=a+.025*j;
          const iris=r+.0035*sin(17*a+j*.27);
          x=iris*cos(angle);
          y=iris*sin(angle);
          z=.1*cos(PI*(j-12)/28);
        }
        break;
      }
      case 1: {
        const plane=floor(j/10), k=(j%5)/4-.5;
        const h=j%10<5?u:k, v=j%10<5?k:u;
        const spin=phase*.34+.25;
        x=(h*cos(spin)-v*sin(spin))*.55+(plane-1.5)*.038;
        y=(h*sin(spin)+v*cos(spin))*.205+(plane-1.5)*.109;
        z=(h*sin(spin)+v*cos(spin))*.38;
        break;
      }
      case 2: {
        // Quadratic attention links over a row of token embeddings.
        const start=(j*7)%11, stop=(start+1+floor(j/4))%11;
        const length=Math.abs(stop-start)/10;
        x=(mix(start,stop,t)-5)*.092;
        y=.105-(.06+.26*length)*4*t*(1-t);
        z=.05*sin(PI*t)*cos(PI*t+j);
        break;
      }
      case 3: {
        const layer=j<12?0:j<28?1:2;
        const n=j-(layer===0?0:layer===1?12:28), h=layer===0?3:4, k=layer===2?3:4;
        const left=floor(n/k)-(h-1)/2, right=n%k-(k-1)/2;
        x=(layer-1.5+t)*.292;
        y=.143*mix(left,right,ease(t));
        z=.057*sin((layer+t)*PI);
        break;
      }
      case 4: {
        const phi=(j/rows)*tau;
        const spin=phase*1.8;
        const v=3*a+spin, theta=2*a+.17*sin(spin);
        const r=.318+.084*cos(v)+.055*cos(phi);
        x=r*cos(theta);
        y=.53*r*sin(theta)+.144*sin(v)+.073*sin(phi);
        z=r*sin(theta)-.124*sin(v);
        break;
      }
      case 5: {
        const r=.164+(j%20)*.00365;
        if (j<20) {
          x=-.278+r*cos(a);
          y=r*sin(a);
        } else if (t < .875) {
          const angle=mix(tau-.66,.15,t/.875);
          x=.204+r*cos(angle);
          y=r*sin(angle);
        } else {
          x=.204+mix(r,.005,(t-.875)*8);
          y=.15*r+((j%20)-9.5)*.0028;
        }
      }
    }
    xyz[0]=x;
    xyz[1]=y;
    xyz[2]=z;
  }

  const from=new Float32Array(3), to=new Float32Array(3);
  const px=new Float32Array(rows*(steps+1)), py=new Float32Array(px.length);
  const shapeWeight=(stage,phase) => 1-ease(clamp(Math.abs(phase-stage)*1.9));

  // A family of phase-shifted waves converges on the subject as the
  // reader moves between chapters, then subsides at each resting point.
  function trace({x,y,size,shape},ink) {
    const phase=tau*shape;
    const gap=sin(PI*shape)**2;
    const power=ease(clamp(shape*3))*ease(clamp((5-shape)*3));
    if (power<.001) return [y,y];
    const amp=min(width*.26,height*.26,205);
    const span=max(width*.98,520);
    const center=cos(phase*.46);
    const offset=.48*sin(phase*.61);
    const count=width<600?5:7;
    const samples=80;
    ctx.strokeStyle=ctx.fillStyle=ink;
    ctx.lineWidth=width<600?.9:1;
    // A moving dot on the middle strand echoes the full stop in the wordmark.
    const pulse=(.5-.5*cos(shape*PI))*width;
    let pulseY,previous,lo=y,hi=y;
    ctx.beginPath();
    for (let strand=0;strand<count;strand++) {
      const j=strand/(count-1)-.5;
      for (let i=0;i<=samples;i++) {
        const u=width*i/samples;
        const v=(u-x)/span;
        const spread=ease(clamp(Math.abs(u-x)/size*2));
        const main=sin(9*v+offset+j)*cos(3*v+phase*.31);
        const sway=sin(16*v+phase*.54+j*2);
        const h=y+amp*spread*(.6*main+center*v+.28*sway+j*.72);
        lo=min(lo,h); hi=max(hi,h);
        if (!i) ctx.moveTo(u,h); else ctx.lineTo(u,h);
        if (j===0) {
          if (i===Math.ceil(pulse/width*samples)) pulseY=mix(previous ?? h,h,1+pulse/width*samples-i);
          previous=h;
        }
      }
    }
    ctx.globalAlpha=power*(.045+.22*gap);
    ctx.stroke();
    ctx.globalAlpha=power*gap;
    ctx.beginPath();
    ctx.arc(pulse,pulseY,2.75,0,tau);
    ctx.fill();
    return [lo-4,hi+4];
  }

  function weave(pose,ink) {
    const {shape,x,y,size}=pose;
    const first=min(4,floor(shape)), t=shape-first;
    const bend=sin(PI*t), turn=.28*sin(shape*tau*.84)*clamp(5-shape);
    const ct=cos(turn), st=sin(turn);
    const f=mix(t,ease(t),.59);
    const density=mix(.68,1,ease(clamp((size-155)/110)));
    let k=0;
    for (let j=0;j<rows;j++) {
      const theta=tau*j/rows, drift=bend*.036*sin(theta);
      const travel=clamp(f+drift);
      const lift=bend*.085*cos(theta);
      for (let i=0;i<=steps;i++,k++) {
        const u=i/steps;
        point(first,j,u,shape,from);
        point(first+1,j,u,shape,to);
        const dx=mix(from[0],to[0],travel);
        const dy=mix(from[1],to[1],travel)+lift*sin(PI*u);
        const dz=mix(from[2],to[2],travel);
        const depth=dz*ct+dx*st;
        const projection=size/(1-.32*depth);
        px[k]=x+projection*(dx*ct-dz*st);
        py[k]=y+projection*(dy+drift*cos(u*tau));
      }
    }
    ctx.strokeStyle=ctx.fillStyle=ink;
    ctx.lineJoin='bevel';
    ctx.lineCap='round';
    // Group strokes by depth. Drawing the contours as paths keeps the
    // crossings translucent even when dozens of curves coincide.
    for (let group=0;group<4;group++) {
      ctx.lineWidth=(group===0?1.05:.77)*density;
      ctx.globalAlpha=(group===0?.76:.43)*(1-.38*bend);
      ctx.beginPath();
      for (let j=group;j<rows;j+=4) {
        k=j*(steps+1);
        ctx.moveTo(px[k],py[k]);
        for (let i=1;i<=steps;i++) ctx.lineTo(px[k+i],py[k+i]);
      }
      ctx.stroke();
    }
    ctx.globalAlpha=.84;
    ctx.beginPath();
    for (let j=0;j<rows;j+=2) {
      for (let i=(j%6);i<steps;i+=8) {
        k=j*(steps+1)+i;
        const r=(j%4===0?1.42:.86)*density;
        ctx.moveTo(px[k]+r,py[k]);
        ctx.arc(px[k],py[k],r,0,tau);
      }
    }
    ctx.fill();
    const lens=shapeWeight(0,shape), map=shapeWeight(1,shape);
    if (lens>.02) {
      ctx.globalAlpha=lens*.82;
      ctx.lineWidth=1.1;
      ctx.beginPath();
      for (const sx of [-1,1]) for (const sy of [-1,1]) {
        ctx.moveTo(x+sx*size*.445,y+sy*size*.261);
        ctx.lineTo(x+sx*size*.528,y+sy*size*.261);
        ctx.lineTo(x+sx*size*.528,y+sy*size*.179);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x,y,size*.045,0,tau);
      ctx.fill();
      ctx.globalAlpha=lens*.57;
      ctx.lineWidth=.8;
      ctx.beginPath();
      for (let i=0;i<48;i++) {
        const a=i*tau/48+.65*shape;
        ctx.moveTo(x+size*.073*cos(a),y+size*.073*sin(a));
        ctx.lineTo(x+size*.18*cos(a+.12),y+size*.18*sin(a+.12));
      }
      ctx.stroke();
    }
    if (map>.05) {
      ctx.globalAlpha=map*.8;
      ctx.lineWidth=1;
      ctx.setLineDash([3,4]);
      ctx.beginPath();
      for (let j=0;j<=4;j+=4) for (let i=0;i<=steps;i+=steps) {
        for (let h=0;h<4;h++) {
          k=(h*10+j)*(steps+1)+i;
          if (h===0) ctx.moveTo(px[k],py[k]); else ctx.lineTo(px[k],py[k]);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Make selected vertices a little heavier than the connecting filaments.
    const words=shapeWeight(2,shape), nodes=shapeWeight(3,shape);
    if (words+nodes>.03) {
      ctx.globalAlpha=(words+nodes)*.88;
      ctx.beginPath();
      for (let row=0;row<rows;row++) {
        k=row*(steps+1);
        const r=nodes*min(6,size*.017)+words*min(5,size*.011);
        ctx.moveTo(px[k]+r,py[k]);
        ctx.arc(px[k],py[k],r,0,tau);
        if (row>=28 && nodes>0) {
          ctx.moveTo(px[k+steps]+r,py[k+steps]);
          ctx.arc(px[k+steps],py[k+steps],r,0,tau);
        }
      }
      ctx.fill();
    }
    if (shape>4.5) {
      ctx.globalAlpha=shapeWeight(5,shape);
      ctx.beginPath();
      ctx.arc(x+.509*size,y+.194*size,size*.04,0,tau);
      ctx.fill();
    }
    ctx.globalAlpha=1;
  }

  // Feather a small, page-sized stencil only when the layout changes. A scroll
  // frame then needs one crop, regardless of the number of visible paragraphs.
  const veil=document.createElement('canvas');
  function masks() {
    const docHeight=end+root.clientHeight;
    const scale=min(.25,4096/docHeight,2048/width);
    veil.width=Math.ceil(width*scale);
    veil.height=Math.ceil(docHeight*scale);
    const pen=veil.getContext('2d');
    pen.scale(scale,scale);
    pen.shadowColor='#000';
    pen.shadowBlur=16*scale;
    const range=document.createRange();
    function hide(selector,opacity,pad,inline=false) {
      pen.globalAlpha=opacity;
      for (const el of document.querySelectorAll(selector)) {
        if (el.tagName!=='SUMMARY' && el.closest('details:not([open])')) continue;
        if (!el.getClientRects().length) continue;
        // Avoid reserving an entire grid track for a short label.
        if (inline) range.selectNodeContents(el);
        const box=rect(inline ? range : el);
        if (!box.w || !box.h) continue;
        pen.fillRect(box.x-pad,box.y-pad,box.w+pad*2,box.h+pad*2);
      }
    }
    hide('h1,.section-head h2,.track h3',.58,4,true);
    hide('.identity img,.identity>div,.desk,.more,.back,.profiles a,.go,.project-list i,.filters button,.address a,#copy,#copied,.end',.98,6);
    hide('.intro p,.interests li,#interest-title,.topics h3,.topics p,.paper h3,.paper p,.meta,.byline,.submission,.project-list h3,.project-list p,.track h4,.track p,.date,summary,.extra ul,#contact p',.91,5,true);
    hide('.sf-story,.sf-chart',.96,4);
    hide('canvas[data-art]',.65,0);
    return scale;
  }

  function paint(y) {
    ctx.clearRect(0,0,width,height);
    const pose=locate(y);
    // Bind ink to the actual paper under each part of the drawing so that
    // crossing a light/dark boundary never recolors the entire shape at once.
    const top=max(0,floor(pose.y-pose.size*.58));
    const bottom=min(height,Math.ceil(pose.y+pose.size*.58));
    const primary=bounds.findIndex(box=>box.y<=y && box.y+box.h>=y+height);
    const colors=dark ?
      ['#96baff','#abc6ff','#ffcf9c','#94baff','#8fe4cd','#e4f5ff'] :
      ['#244fe1','#204dd4','#3254cb','#94baff','#007e80','#e4f5ff'];
    const ink=primary>=0?colors[primary]:ctx.createLinearGradient(0,0,0,height);
    if (primary<0) bounds.forEach((box,i) => {
      if (box.y+box.h<y || box.y>y+height) return;
      ink.addColorStop(clamp((box.y-y)/height),colors[i]);
      ink.addColorStop(clamp((box.y+box.h-y)/height),colors[i]);
    });
    const [lo,hi]=trace(pose,ink);
    weave(pose,ink);
    ctx.globalCompositeOperation='destination-out';
    // Restrict the mask pass to the strip that actually contains ink.
    const a=max(0,min(lo,top)), b=min(height,max(hi,bottom));
    if (b>a) ctx.drawImage(veil,0,(y+a)*protection,width*protection,(b-a)*protection,0,a,width,b-a);
    ctx.globalCompositeOperation='source-over';
  }

  function draw() {
    pending = false;
    if (quiet.matches || document.hidden) return;
    const dirty = layoutDirty;
    if (dirty && !measure()) return;
    const y = max(0,min(end,scrollY));
    if (y === last && !dirty) return;
    last = y;
    paint(y);
  }
  function request() {
    if (pending || quiet.matches || document.hidden) return;
    pending = true;
    requestAnimationFrame(draw);
  }
  function resize() {layoutDirty=true;request();}
  function preference() {
    canvas.hidden=quiet.matches;
    if (quiet.matches) {
      canvas.width=canvas.height=1;
      window.removeEventListener('scroll',request);
    } else {
      window.addEventListener('scroll',request,{passive:true});
      resize();
    }
  }
  const layout = new ResizeObserver(resize);
  for (const el of [header,...sections]) layout.observe(el);
  new MutationObserver(resize).observe(root,{attributes:true,attributeFilter:['data-theme']});
  document.fonts?.ready.then(resize);
  window.addEventListener('resize',resize);
  window.addEventListener('pageshow',resize);
  document.addEventListener('visibilitychange',resize);
  if (quiet.addEventListener) quiet.addEventListener('change',preference);
  else quiet.addListener(preference);
  preference();
})();
