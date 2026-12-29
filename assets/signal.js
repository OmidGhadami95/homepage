// Position shapes the drawing. A separate clock animates its highlights.
(() => {
  'use strict';
  const canvas = document.getElementById('signal-scene');
  const ctx = canvas.getContext('2d');
  const live=document.getElementById('signal-live');
  const pen=live.getContext('2d');
  if (!ctx || !pen || !window.ResizeObserver) return;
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
  let layoutDirty = true, last = -1;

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
    const label=rect(document.querySelector('.identity>div'));
    const left=label.x+label.w+14, right=intro.x+intro.w+(wide ? 13 : 3);
    const heroY = identity.y + identity.h*.39;
    const heroSize = min(intro.w*(phone ? .36 : .52),wide ? 282 : 234, height*.45,max(55,(right-left)/1.056));
    const heroX = max(left+heroSize*.528,min(right-heroSize*.528,intro.x+intro.w*(wide ? .78 : .83)));
    const slot=rect(signature);
    const markSize=min(slot.w*.91,slot.h*1.83,(height-bar)*1.6);
    const finishX=slot.x+slot.w/2;
    const finishY=slot.y-end+slot.h/2;
    // Stops use actual document measurements. Filtered lists, changed fonts and
    // open disclosures all change the length of the corresponding scene.
    frames = [];
    function key(at, shape, x, y, size) {
      frames.push({at,shape,x,y,size});
    }
    // Short headers on a phone get a small illustration above the title.
    // On larger screens keep the graphic between the name and the action.
    const narrow=width<=700;
    function chapter(i,scale,ratio,space,dy=0) {
      const box=bounds[i];
      const room=rect(sections[i].querySelector('.section-head')).y-box.y;
      if (narrow) {
        const figureSize=[0,1.32,2.06,1.76,1.02][i]*room;
        key(y(box),i,width*.5,bar+room*(i===2?.63:.50),figureSize);
        return;
      }
      const cy=min(title(i)+dy,bar+space*.5);
      const heightLimit=[0,.31,.235,.216,.405][i];
      const size=min(large*scale,(cy-bar-17)/heightLimit);
      key(y(box),i,width*ratio,cy,max(80,size));
    }
    key(0,0,heroX,heroY,heroSize);
    key(.42*y(research),.34,wide ? intro.x+intro.w*.93 : edge,mid,small);
    chapter(1,.69,.54,rect(document.querySelector('.topics')).y-research.y);
    if (narrow) key(y(research)+170,1.15,edge,bar+150,small);
    key(y(research)+research.h*.48,1.55,edge,mid,small);
    chapter(2,1.13,.595,rect(document.querySelector('.filters')).y-papers.y+72,wide?19:3);
    if (!wide) key(y(papers)+min(162,papers.h*.32),2.09,edge,bar+155,small);
    key(y(papers)+papers.h*.45,2.21,!wide ? edge : width*.102,mid,small*1.12);
    key(y(papers)+papers.h*.72,2.66,!wide ? edge : width*.14,mid,small);
    const usable=min(rect(document.querySelector('.sf-story')).y,rect(document.querySelector('.sf-chart')).y)-projects.y;
    chapter(3,.79,.562,usable);
    // Move through the outer margin before the chart reaches center stage.
    key(y(projects)+min(wide?196:135,projects.h*.25),3.17,edge,bar+min(176,height*.34),small);
    key(y(projects)+projects.h*.46,3.28,edge,mid,small*1.27);
    chapter(4,.699,wide?.655:.615,rect(document.querySelector('.track')).y-experience.y);
    const room = max(0,end-y(experience));
    key(y(experience)+room*.38,4.07,width>850 ? rail.x+rail.w*.4 : edge,mid,small*.97);
    key(y(experience)+room*.65,4.25,width>850 ? rail.x+rail.w*.55 : edge,mid,small*1.06);
    frames = frames.filter(f => f.at<end-1);
    // Land on the mark just before the bottom. Then pin it to the
    // footer in document coordinates, including on short landscape screens.
    const dock=min(end,max(frames[frames.length-1].at+1,end-min(125,footer.h*.24,height-finishY-markSize*.29)));
    const remaining=dock-frames[frames.length-1].at;
    const stacked=slot.y>=rect(document.querySelector('.contact-copy')).y+5;
    if(stacked && remaining>90){
      // Let the strands pass beside the address. They only become opaque
      // once they have arrived in the dedicated space below it.
      const runway=min(118,remaining*.57);
      const base=finishY+end-dock;
      key(dock-runway,4.59,width*.98,min(height-42,base+35),small*.71);
      key(dock-runway*.64,4.72,width*.87,min(height-12,base+58),small*.62);
    }else if(remaining>105) {
      key(dock-min(181,remaining*.53),4.71,finishX,finishY+end-dock-32,markSize*.74);
    }
    if(dock<end-1)key(dock,5,finishX,finishY+end-dock,markSize);
    key(end,5,finishX,finishY,markSize);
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
    if(a.shape===5)return {x:a.x,y:a.y-(y-a.at),size:a.size,shape:5};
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
      case 5: return destination(j,t,xyz);
    }
    xyz[0]=x;
    xyz[1]=y;
    xyz[2]=z;
  }

  const from=new Float32Array(3), to=new Float32Array(3);
  const px=new Float32Array(rows*(steps+1)), py=new Float32Array(px.length);
  const eyeWeight=shape => 1-ease(clamp((shape-.01)/.066));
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
    if(shape>=4)makeGlyph();
    if(shape>=4.985) return;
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
    const strength=(1-eyeWeight(shape))*(1-markWeight(shape));
    // Group strokes by depth. Drawing the contours as paths keeps the
    // crossings translucent even when dozens of curves coincide.
    for (let group=0;group<4;group++) {
      ctx.lineWidth=(group===0?1.05:.77)*density;
      ctx.globalAlpha=strength*(group===0?.76:.43)*(1-.38*bend);
      ctx.beginPath();
      for (let j=group;j<rows;j+=4) {
        k=j*(steps+1);
        ctx.moveTo(px[k],py[k]);
        for (let i=1;i<=steps;i++) ctx.lineTo(px[k+i],py[k+i]);
      }
      ctx.stroke();
    }
    ctx.globalAlpha=strength*.84;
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
      ctx.globalAlpha=lens*.68;
      ctx.lineWidth=1.1;
      ctx.beginPath();
      for (const sx of [-1,1]) for (const sy of [-1,1]) {
        ctx.moveTo(x+sx*size*.445,y+sy*size*.236);
        ctx.lineTo(x+sx*size*.528,y+sy*size*.236);
        ctx.lineTo(x+sx*size*.528,y+sy*size*.168);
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
    hide('h1,.section-head h2,#contact h2,.track h3',.58,4,true);
    hide('.identity img,.identity>div,.desk,.more,.back,.profiles a,.go,.project-list i,.filters button,.address a,#copy,#copied,.end',.98,6);
    hide('.intro p,.interests li,#interest-title,.topic,.topics h3,.topics p,.paper h3,.paper p,.meta,.byline,.submission,.project-list h3,.project-list p,.track h4,.track p,.date,summary,.extra ul,#contact p',.91,5,true);
    hide('.sf-story,.sf-chart,.volume figcaption,.lab-note h2,.lab-note p,.lab-note button',.96,4);
    hide('#volume-art',.9,2);
    hide('canvas[data-art]',.65,0);
    return scale;
  }

  function paint(y,pose) {
    ctx.clearRect(0,0,width,height);

    // Bind ink to the actual paper under each part of the drawing so that
    // crossing a light/dark boundary never recolors the entire shape at once.
    const top=max(0,floor(pose.y-pose.size*.58));
    const bottom=min(height,Math.ceil(pose.y+pose.size*.58));
    const primary=bounds.findIndex(box=>box.y<=y && box.y+box.h>=y+height);
    const colors=dark ?
      ['#62d6da','#88eed9','#7dceee','#8beeda','#a2ede7','#b7fff9'] :
      ['#006e69','#00847d','#227790','#16655f','#065960','#b7fff9'];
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

  const glass=document.createElement('canvas');
  let glassTheme;
  // Engrave the lens once per theme. Its ribs, fine ticks and color ramp
  // share a single cached bitmap even as the pupil looks around.
  function iris() {
    if (glassTheme===dark) return glass;
    glassTheme=dark;
    glass.width=glass.height=256;
    const g=glass.getContext('2d');
    g.translate(128,128);
    const rgb=g.createRadialGradient(0,0,58,0,0,120);
    const ramp=['#076975','#1caba2','#b6f9e4','#2cc5b5'];
    [0,.25,.78,1].forEach((at,i)=>rgb.addColorStop(at,ramp[i]));
    g.fillStyle=rgb;
    g.globalAlpha=.78;
    g.beginPath();g.arc(0,0,118,0,tau);g.fill();
    for (let j=0;j<104;j++) {
      g.rotate(tau/104);
      g.strokeStyle=j%3===0?ramp[0]:'#fff';
      g.lineWidth=j%4===0?2.6:1.35;
      g.globalAlpha=.3+.26*cos(j*3.2);
      g.beginPath();
      g.moveTo(65+5*cos(j*6.8),0);
      g.quadraticCurveTo(83,9,110+6*sin(j*4),4);
      g.stroke();
    }
    for (const r of [62,70,101,112,120]) {
      g.lineWidth=r===120?2.5:1.4;
      g.globalAlpha=r===120?.91:.68;
      g.strokeStyle=r===120?ramp[3]:'#eefbff';
      g.beginPath();g.arc(0,0,r,0,tau);g.stroke();
    }
    return glass;
  }

  function circle(x,y,r,color,alpha=1) {
    pen.globalAlpha=alpha;
    pen.fillStyle=color;
    pen.beginPath();
    pen.arc(x,y,r,0,tau);
    pen.fill();
  }

  // A short saccade, then a much longer fixation. Pointer motion only
  // nudges the existing gaze, and never starts an extra rendering loop.
  const looks=[[0,0,0],[1.35,.074,.012],[3.8,-.068,-.014],[5.6,-.044,.027],
    [7.4,.026,.004],[10.75,.084,-.006],[12.2,-.069,.02],[15,0,0]];
  let cursorAt=-10, aimX=0, aimY=0, gazeX=0, gazeY=0;
  function watch(e) {
    if(e.pointerType==='mouse' && pose?.shape>4.75 && playing())return aimMark(e);
    if (e.pointerType!=='mouse' || !pose || pose.shape>.34 || !playing()) return;
    cursorAt=seconds;
    aimX=.078*Math.tanh((e.clientX-pose.x)/148);
    aimY=.032*Math.tanh((e.clientY-pose.y)/135);
  }
  function blink(t) {
    if (paused) return 1;
    for (const start of [2.82,8.96,14.22]) {
      const u=(t%16)-start;
      if (u>=0 && u<.41)
        return 1-ease(clamp(u/.14))+ease(clamp((u-.18)/.23));
    }
    return 1;
  }
  function look(time) {
    const t=time%16;
    let next=1;
    while (next+1<looks.length && t>=looks[next+1][0]) next++;
    const a=looks[next-1], b=looks[next];
    const f=ease(clamp((t-b[0])/.26));
    const follow=1-ease(clamp((time-cursorAt-1.3)/.8));
    const dx=mix(mix(a[1],b[1],f),aimX,follow);
    const dy=mix(mix(a[2],b[2],f),aimY,follow);
    gazeX=mix(gazeX,dx,.56);
    gazeY=mix(gazeY,dy,.56);
  }

  // Small, hand-drawn digits keep the counters clear on low-DPI phones.
  function bits(t,s,weight) {
    const cols=s<164?2:4, rows=s<164?2:3;
    const step=cols===2?.065:.038;
    pen.lineWidth=max(.94/s,step*.115);
    for (let n=0;n<cols*rows;n++) {
      const phase=t*.64+n*.382+.18*sin(n*7);
      const f=phase-floor(phase);
      const one=(floor(phase)+n)%2;
      const x=(n%cols-(cols-1)/2)*step;
      const y=(floor(n/cols)-(rows-1)/2)*step*1.13;
      pen.globalAlpha=weight*(.2+.8*sin(PI*f)**.76);
      pen.strokeStyle=one?'#fff':'#6ef8ff';
      pen.beginPath();
      if (one) {
        pen.moveTo(x-step*.16,y-step*.16);
        pen.lineTo(x,y-step*.32);
        pen.lineTo(x,y+step*.32);
      } else {
        pen.ellipse(x,y,step*.19,step*.31,0,0,tau);
      }
      pen.stroke();
    }
  }

  function eye(time,weight) {
    const {x,y,size:s}=pose;
    const ink=dark?'#73edd8':'#006863';
    const light=dark?'#59f5f0':'#0089dc';
    const open=blink(time);
    look(time);
    const gx=gazeX, gy=gazeY;
    pen.save();
    pen.translate(x,y);
    pen.scale(s,s);
    pen.lineCap='round';
    const seam=.052;
    function edge(side,offset=0) {
      const depth=mix(seam,side*(.245+offset),open);
      const dir=side<0?1:-1;
      pen.bezierCurveTo(-dir*.165-.037,depth-dir*.035,dir*.165-.037,depth+dir*.035,dir*.48,0);
    }
    // Clip the entire iris behind two lids that close on the same curve.
    pen.beginPath();
    pen.moveTo(-.48,0);
    edge(-1);edge(1);
    pen.closePath();
    pen.save();
    pen.clip();
    pen.fillStyle='#56aead';
    pen.globalAlpha=.19*weight;pen.fill();
    pen.translate(gx,gy);
    pen.globalAlpha=.84*weight;
    pen.drawImage(iris(),-.195,-.195,.39,.39);
    pen.strokeStyle=dark?'#cafffc':'#eefeff';
    pen.globalAlpha=weight*.92;
    pen.lineWidth=1.65/s;
    for (let i=0;i<3;i++) {
      const a=time*.78+i*tau/3;
      pen.beginPath();
      pen.arc(0,0,.151,a,a+.82);
      pen.stroke();
      circle(.151*cos(a),.151*sin(a),.007,'#fff',weight);
    }
    circle(0,0,.103+.003*sin(time*2.2),'#063436',.92*weight);
    bits(time,s,weight);
    circle(-.089,-.09,.022,'#ffffff',weight*.98);
    circle(-.06,-.127,.008,'#ffffff',weight*.94);
    pen.restore();
    for (const side of [-1,1]) {
      for (let j=0;j<4;j++) {
        pen.beginPath();
        pen.moveTo(side*.48,0);
        edge(side,j*.019);
        pen.strokeStyle=j===2 ? light : ink;
        pen.lineWidth=(j===0?1.65:.85)/s;
        pen.globalAlpha=weight*(j===0?.61:(.39-j*.072)*open);
        pen.stroke();
      }
    }
    // Soft calibration dots at each corner of the eye.
    for (const sign of [1,-1]) {
      circle(sign*.48,0,.008,ink,weight*.64);
      circle(sign*.513,0,.004,light,weight*.83);
    }
    pen.restore();
  }

  // Sample the same projected curves used in the scroll drawing. Even
  // halfway through a morph, the light never leaves its filament.
  let color,core;
  function along(coords,row,u) {
    const v=clamp(u)*steps, i=min(steps-1,floor(v)), k=row*(steps+1)+i;
    return mix(coords[k],coords[k+1],v-i);
  }
  function segment(row,a,b,weight,stroke,lineWidth=1.35) {
    if (weight<.005 || b<=0 || a>=1) return;
    pen.globalAlpha=weight;
    pen.lineWidth=lineWidth;
    pen.strokeStyle=stroke;
    pen.beginPath();
    pen.moveTo(along(px,row,a),along(py,row,a));
    for (let i=floor(clamp(a)*steps)+1;i<clamp(b)*steps;i++) {
      const k=row*(steps+1)+i;
      pen.lineTo(px[k],py[k]);
    }
    pen.lineTo(along(px,row,b),along(py,row,b));
    pen.stroke();
  }
  function spark(row,u,r,weight) {
    if (weight<=.002) return;
    const x=along(px,row,u), y=along(py,row,u);
    circle(x,y,r*3.1,color,weight*.084);
    circle(x,y,r*1.8,color,weight*.22);
    circle(x,y,r,color,weight);
    circle(x,y,r*.5,core,weight);
  }
  function travel(row,u,weight,r=2.7) {
    const length=.22;
    for (let j=0;j<5;j++) {
      const t=u-j*length/5;
      segment(row,t-length/5,t,weight*(1-j/5)*.92,color,1.65-j*.17);
    }
    spark(row,u,r,weight);
  }

  function attention(t,weight) {
    // These longer links reach over several tokens. The next source
    // lights just before the preceding token finishes receiving.
    const order=[26,18,9,21,15,25,20,13];
    const beat=t/1.65;
    for (let j=0;j<2;j++) {
      const p=beat+.5*j, row=order[(floor(p)+4*j)%order.length];
      const f=p%1, alpha=(j?.52:.9)*weight;
      const u=clamp((f-.08)/.77);
      segment(row,0,1,alpha*.52*sin(PI*f),color);
      spark(row,0,4.4,alpha*sin(PI*clamp(f*2)));
      travel(row,u,alpha*ease(clamp(f*7))*ease(clamp((1-f)*7)));
      spark(row,1,5,alpha*sin(PI*clamp((f-.68)/.32)));
    }
  }

  // The mesh is a 3 → 4 → 4 → 3 graph. Select one continuous route,
  // with weaker signals fanning out from its active neuron at every hop.
  const routes=[[1,0,2,1],[0,2,1,2],[2,3,0,1],[1,2,3,0],[0,1,2,0],[2,1,0,2]];
  const starts=[0,12,28], fan=[4,4,3];
  function fire(t,weight) {
    const beat=t/2.95;
    const nodes=routes[floor(beat)%routes.length];
    const age=(beat%1)*4;
    const radius=min(5.2,max(3,pose.size*.014));
    const fade=weight*ease(clamp(age*3.6))*ease(clamp((4-age)*1.5));
    for (let layer=0;layer<3;layer++) {
      const u=age-layer-.21;
      if (layer && u<0) break;
      const first=starts[layer]+nodes[layer]*fan[layer];
      const row=first+nodes[layer+1];
      const front=clamp(u);
      const glow=fade*ease(clamp(1.4-u*.72));
      spark(row,0,radius,glow);
      segment(row,0,front,fade*.46,color,1.3);
      if (u>=0 && u<=1) {
        for (let branch=first;branch<first+fan[layer];branch++) {
          if (branch!==row) travel(branch,front,.38*fade*sin(PI*front),1.9);
        }
        travel(row,front,fade,3.2);
      }
      if (u>=1) {
        const k=(row+1)*(steps+1)-1;
        const ring=clamp((u-1)*1.25);
        spark(row,1,radius,fade*(1-ring));
        pen.lineWidth=1;
        pen.strokeStyle=color;
        pen.globalAlpha=.85*fade*(1-ring);
        pen.beginPath();
        pen.arc(px[k],py[k],radius*(1+2*ring),0,tau);
        pen.stroke();
      }
    }
  }

  // Follow one receptive field through the four projected feature maps.
  // The first five strands in each plane are its horizontal grid lines.
  function scan(t,weight) {
    const cycle=t/3.6;
    const columns=[1,2,0,2,3,1], k=floor(cycle)%columns.length;
    const column=mix(columns[k],columns[(k+1)%columns.length],ease(clamp((cycle%1-.77)/.23)));
    for (let i=0;i<4;i++) {
      const wave=cycle-i*.10;
      const phase=wave-floor(wave);
      const scanY=4*(.5-.5*cos(tau*phase));
      const row=floor(min(3.99,scanY));
      const a=i*10+row, b=a+1;
      const strength=weight*(.28+.67*(.5+.5*cos(tau*(phase-.31))));
      const left=column*.25, right=left+.25;
      pen.fillStyle=color;
      pen.globalAlpha=strength*.36;
      pen.beginPath();
      pen.moveTo(along(px,a,left),along(py,a,left));
      pen.lineTo(along(px,a,right),along(py,a,right));
      pen.lineTo(along(px,b,right),along(py,b,right));
      pen.lineTo(along(px,b,left),along(py,b,left));
      pen.closePath();
      pen.fill();
      const f=scanY-row;
      const coord=(list,u)=>mix(along(list,a,u),along(list,b,u),f);
      pen.beginPath();
      pen.strokeStyle=color;
      pen.lineWidth=1.4;
      pen.globalAlpha=strength*.76;
      for (let j=0;j<=steps;j++) {
        const u=j/steps;
        pen.lineTo(coord(px,u),coord(py,u));
      }
      pen.stroke();
      const x=coord(px,left+.125), y=coord(py,left+.125);
      circle(x,y,6,color,strength*.17);
      circle(x,y,2.8,color,strength);
      circle(x,y,1.3,core,strength);
    }
  }

  // Two counterphased bands sweep the folds of the continuous surface.
  function surface(t,weight) {
    const turn=t*.123;
    for (let j=0;j<2;j++) {
      const a=turn+j*.5;
      const u=a%1;
      for (let k=0;k<rows;k+=4) {
        const alpha=weight*(j?.4:.7)*(.72+.28*cos(k*tau/rows));
        for (let p=0;p<3;p++) {
          const tip=u-p*.035;
          segment(k,tip-.035,tip,alpha*(1-p*.29),color,1.1);
          if (tip<.035) segment(k,tip+.965,tip+1,alpha*(1-p*.29),color,1.1);
        }
        if (k%12===0) spark(k,u,2,alpha);
      }
    }
  }

  // The outlines in the page's small SVG are also the cross-sections of
  // the four solids. Cache arc-length samples once, on approach to Contact.
  const signature = document.querySelector('.signature');
  let rings, faces, responseX=0, responseY=0, hoverX=0, hoverY=0, pointed=-8;
  function makeGlyph(){
    if(rings) return;
    const paths=[...signature.querySelectorAll('defs path'),
      ...signature.querySelectorAll('#og-type path:not(:first-child)')];
    rings=paths.map((path,j)=>{
      const length=path.getTotalLength(), count=[192,112,288,64][j];
      const p=new Float32Array(count*2);
      for(let i=0;i<count;i++){
        const v=path.getPointAtLength(length*i/count);
        p[i*2]=v.x-237; p[i*2+1]=v.y-93;
      }
      return p;
    });
    faces=rings.map(t=>new Float32Array(t.length));
  }
  // End each of the 40 strands on an actual edge instead of substituting
  // text over the old drawing. The O counter has its own contour.
  function destination(j,u,xyz){
    const i=j<11?0:j<18?1:j<36?2:3;
    const ring=rings[i], k=(Math.round(u*ring.length/2)*2)%ring.length;
    const z=((j%5)-2)*12;
    const x=ring[k], y=ring[k+1];
    xyz[0]=(x*.96-z*.3)/474;
    xyz[1]=(y-.06*x-z*.25)/474;
    xyz[2]=(z+.24*x+.25*y)/474;
  }
  function aimMark(e) {
    pointed=seconds;
    hoverX=Math.tanh((e.clientX-pose.x)*2.6/pose.size);
    hoverY=Math.tanh((e.clientY-pose.y)*3/pose.size);
  }
  function markWeight(shape){ return ease(clamp((shape-4.72)/.265)); }
  function sign(t,weight) {
    const {x,y,size}=pose;
    const pointer=1-ease(clamp((seconds-pointed-1.5)/1.8));
    if(!paused){
      responseX=mix(responseX,pointer*hoverX,.18);
      responseY=mix(responseY,pointer*hoverY,.18);
    }
    const settle=1-ease(clamp(t/1.5));
    const yaw=-.315-.14*sin(.87*t)-.21*settle+responseX*.28;
    const pitch=.275+.095*sin(.92*t+.43)+.14*settle-responseY*.18;
    const ca=cos(yaw), sa=sin(yaw), cb=cos(pitch), sb=sin(pitch);
    const roll=.017*sin(.62*t);
    const expand=(.5+.5*cos(.85*t-.3))**4;
    const depth=39+14*expand+32*settle;
    // Tilt all layers and project them through the same pinhole.
    const screen=new Float32Array(2);
    function project(a,b,z,out=screen,index=0) {
      const X=a*ca+z*sa, Z=z*ca-a*sa;
      const Y=b*cb-Z*sb;
      const perspective=1/(1-(Z*cb+b*sb)*.00086);
      out[index]=X*perspective;
      out[index+1]=Y*perspective;
      return out;
    }
    function shape(z,first,stop){
      pen.beginPath();
      for(let n=first;n<stop;n++){
        const p=rings[n], q=faces[n];
        for(let i=0;i<p.length;i+=2){
          project(p[i],p[i+1],z,q,i);
          if(i===0)pen.moveTo(q[0],q[1]);
          else pen.lineTo(q[i],q[i+1]);
        }
        pen.closePath();
      }
    }
    function finish(fill,a=1) {
      pen.globalAlpha=a*weight; pen.fillStyle=fill; pen.fill('evenodd');
    }
    function edge(stroke,thick,a=1) {
      pen.globalAlpha=a*weight;pen.strokeStyle=stroke;pen.lineWidth=thick;pen.stroke();
    }
    function gradient(ax,ay,bx,by,colors){
      const g=pen.createLinearGradient(ax,ay,bx,by);
      for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i]);
      return g;
    }
    const frost=gradient(-60,-114,38,108,
      ['#eafffc','#94f5ed','#3ea7be','#135571','#158c99','#67e8d8','#c7fff6']);
    const bevel=gradient(-70,-122,32,108,
      ['#93ffe7','#fcfffb','#3daeb7','#edffff','#81ffdf','#1b899d','#8cf6ec']);
    const wall=gradient(-22,-88,0,125,
      ['#084454','#249ca5','#05202e','#0f6271','#031924','#0e465b','#063142']);
    const pulse=(t*.147+.02)%1;
    const sweep=mix(-380,418,pulse);
    const flare=gradient(sweep-100,-56,sweep+60,36,
      ['#ecffff00','#b0fbff0c','#deffff85','#b0ffff16','#bcfaff00']);
    const heat=Math.exp(-(((pulse-.77)/.087)**2));
    const bright='#d7fffc', mint='#65ffe0';
    const dot=gradient(194,-2,218,85,['#fff','#adfff2',mint,'#28d0be']);
    const width=474/size;
    function star(x,y,r,alpha){
      circle(x,y,r*5.5,'#64fff4',weight*.06*alpha);
      circle(x,y,r*2.5,'#65ffe0',weight*.18*alpha);
      circle(x,y,r,'#edffff',weight*alpha);
    }
    pen.save();
    pen.translate(x,y);
    pen.scale(1/width,1/width);
    pen.rotate(roll);
    // Tiny emitters lift off the outlines before returning to the rear plate.
    for(let j=0;j<(size<365?35:65);j++){
      const p=rings[j%3===0?0:2], i=j*86%p.length;
      const f=(t*.135+j*.618034)%1;
      const spread=sin(PI*f);
      const v=project(p[i]+cos(71*j)*40*spread,p[i+1]+sin(j*39)*39*spread,20-depth*f-46*spread);
      const r=(j%7===0?1.55:.88)*max(1,width*.72);
      circle(v[0],v[1],r,mint,weight*spread*(.35+.23*cos(j+.9*t)));
    }
    // A stack of translucent slices separates, then recombines. Reinforce
    // only the leading rim to keep the negative spaces of both glyphs clear.
    const stepCount=width>1.5 ? 7 : 10;
    const front=19;
    for (let j=stepCount;j>=0;j--){
      const f=j/stepCount;
      shape(front-depth*f,0,4);
      if(j===stepCount) {
        finish(wall,.96);
        edge('#7cf6fa',1.22,.76);
      } else if(j>0){
        if(j%4===1)finish(wall,.86);
        edge(j%3===0?'#6fefe6':'#39b6d4',j%3===0?.92:.68,
          .22+.29*(.5+.5*cos(j*.85+t*2))+.19*expand);
      }
    }
    // Draw the neural lattice inside the glass only. Coordinates are seeded
    // in object space so the connections never slide across the front face.
    finish(frost,.98);
    pen.save();
    pen.clip('evenodd');
    const gap=22;
    pen.beginPath();
    for(let j=-5;j<5;j++){
      for(let i=-11;i<=11;i++){
        const u=(i+.48*(j&1))*gap+5*sin(i*12+j*7), v=j*19+6*cos(i*3-j*17);
        const p=project(u,v,front), x0=p[0],y0=p[1];
        for(let k=0;k<3;k++){
          const m=i+(k===0?1:k===1?0:(j%2===0?-1:1));
          const n=j+(k===0?0:1);
          project((m+.48*(n&1))*gap+5*sin(m*12+n*7),n*19+6*cos(m*3-n*17),front);
          pen.moveTo(x0,y0);pen.lineTo(p[0],p[1]);
        }
      }
    }
    edge('#cbffff',.63,.28);
    for(let j=-4;j<=4;j++){
      for(let i=-11;i<=11;i++){
        const u=(i+.48*(j&1))*gap+5*sin(i*12+j*7), v=j*19+6*cos(i*3-j*17);
        const p=project(u,v,front);
        const light=.5+.5*sin(i*13+j*.93-t*1.94);
        circle(p[0],p[1],.72+light*.78,bright,weight*(.36+.56*light));
      }
    }
    pen.globalAlpha=weight;pen.fillStyle=flare;pen.fillRect(-292,-153,584,306);
    pen.restore();
    shape(front,3,4);finish(dot);
    edge('#ecffff',1.7,.75);
    shape(front,0,3);
    edge('#021b34',6,.39);
    edge(bevel,3.7,1);
    edge('#effffd',.84,.75);
    // Counter-propagating light travels along the bevels.
    for(let j=0;j<3;j++){
      const path=faces[j];
      const u=(t*(j===0?.232:j===1?.29:.162)+.51*j+.09)%1;
      const n=path.length/2;
      const head=u*n;
      for(let k=0;k<11;k++){
        const index=(Math.floor(head)-k+n)%n;
        const a=2*index, b=(a+2)%path.length;
        pen.beginPath();pen.moveTo(path[a],path[a+1]);pen.lineTo(path[b],path[b+1]);
        edge(k<5?'#fff':mint,3.6,(1-k/11)*.87);
      }
      const a=2*floor(head), b=(a+2)%path.length, f=head-floor(head);
      star(mix(path[a],path[b],f),mix(path[a+1],path[b+1],f),2.3,.93);
    }
    const [dx,dy]=project(204,63,front+4);
    const glow=pen.createRadialGradient(dx,dy,3,dx,dy,53);
    glow.addColorStop(0,'#ffffff');glow.addColorStop(.32,'#8effde7a');glow.addColorStop(1,'#67ffdb00');
    circle(dx,dy,53,glow,weight*(.15+.82*heat));
    pen.restore();
  }

  function artwork(time) {
    pen.lineCap=pen.lineJoin='round';
    const shape=pose.shape;
    const lens=eyeWeight(shape);
    if (lens>0) eye(time,lens);
    const words=shapeWeight(2,shape);
    if (words>0) attention(time,words);
    const neural=1-ease(clamp((Math.abs(3-shape)-.025)/.12));
    if (neural>0) fire(time-networkStart,neural);
    const maps=1-ease(clamp((Math.abs(1-shape)-.035)/.16));
    const fold=shapeWeight(4,shape);
    if (maps>0) scan(time,maps);
    if (fold>0) surface(time,fold);
    const endMark=markWeight(shape);
    if (endMark>0) sign(time-markStart,endMark);
    const inBetween=1-min(1,lens+words+neural+maps+fold+endMark);
    if (inBetween>.002) {
      for (let j=0;j<4;j++) {
        const p=time*.47+j*.25;
        const row=(floor(p)*7+j*13)%rows;
        travel(row,p%1,inBetween*.76*sin(PI*(p%1))**.6);
      }
    }
  }

  // The full page is only redrawn on a scroll or a layout change. Between
  // scrolls just a small, transparent tile over the current figure is alive.
  let networkStart=0,markStart=0;
  let tile, pose, sleep=0, frame=0, seconds=0, previous=null, paused=false;
  const motion=document.getElementById('motion');
  const runner=document.getElementById('run');
  const dialogs=[...document.querySelectorAll('dialog')];
  const playing=()=>!paused && !runner.hasAttribute('data-running') && !dialogs.some(d=>d.open);
  try { paused=localStorage.getItem('og-motion')==='paused'; } catch {}

  function place() {
    const {x,y,size}=pose;
    // Bucket dimensions to keep the backing store stable during a morph.
    const span=pose.shape<.08 ? .53 : pose.shape>4.72 ? .85 : Math.abs(pose.shape-3)<.16 ? .66 : 1.08;
    const w=Math.ceil((size*1.22+18)/64)*64, h=Math.ceil((size*span+20)/48)*48;
    const scale=min(devicePixelRatio||1,pose.shape<.08?2:1.55,Math.sqrt(340000/(w*h)));
    const left=Math.round(x-w/2), top=Math.round(y-h/2);
    const pw=Math.round(w*scale), ph=Math.round(h*scale);
    if (!tile || tile.w!==w || tile.h!==h || live.width!==pw || live.height!==ph) {
      live.width=pw;
      live.height=ph;
      live.style.width=w+'px';
      live.style.height=h+'px';
    }
    live.style.transform='translate3d('+left+'px,'+top+'px,0)';
    const band=bounds.findIndex(box=>last+y>=box.y && last+y<box.y+box.h);
    const night=dark || band===5;
    color=night?'#67ffe0':'#006763';
    core=night ? '#ffffff' : '#ccffff';
    tile={left,top,w,h};
    pen.setTransform(pw/w,0,0,ph/h,-left*pw/w,-top*ph/h);
  }

  function illuminate(time) {
    const {left,top,w,h}=tile;
    pen.clearRect(left,top,w,h);
    pen.save();
    artwork(time);
    // The last pose sits in a reserved, empty slot. It needs no text mask.
    if (pose.shape===5){pen.restore();return;}
    pen.globalAlpha=1;
    pen.globalCompositeOperation='destination-out';
    pen.drawImage(veil,left*protection,(top+last)*protection,w*protection,h*protection,left,top,w,h);
    pen.restore();
  }

  function draw(now) {
    frame=0;
    if (quiet.matches || document.hidden) return;
    const dirty=layoutDirty;
    if (dirty && !measure()) return;
    const y=max(0,min(end,scrollY));
    const changed=dirty || y!==last;
    if (changed) {
      last=y;
      const prior=pose?.shape ?? 0;
      pose=locate(y);
      if (prior<4.72 && pose.shape>=4.72) markStart=seconds;
      if (Math.abs(prior-3)>.15 && Math.abs(pose.shape-3)<=.15) networkStart=seconds;
      paint(y,pose);
      place();
    }
    const animate=playing();
    if (animate && previous!==null) seconds+=min(.15,max(0,now-previous)/1000);
    previous=animate ? now : null;
    illuminate(seconds);
    if (animate) {
      // A timer lets the browser rest between frames, including on 120 Hz screens.
      const focusing=pose.shape<.08 && (blink(seconds+.09)<1 || seconds-cursorAt<.42 ||
        looks.some(([at])=>Math.abs(seconds%16-at-.12)<.22));
      const rate=focusing ? 38 : pose.shape<.08 ? 14 :
          pose.shape>4.72 ? (seconds-markStart<1.6 || seconds-pointed<.35 ? 30 : width<620 ? 13 : 16) :
          width<620 ? 16 : 21;
      sleep=setTimeout(request,1000/rate-8);
    }
  }
  function request() {
    clearTimeout(sleep);
    if (frame || quiet.matches || document.hidden) return;
    frame=requestAnimationFrame(draw);
  }
  function resize() { layoutDirty=true; request(); }
  function stop() {
    clearTimeout(sleep);
    cancelAnimationFrame(frame);
    frame=0;
    previous=null;
  }
  function trackPointer() {
    if (!quiet.matches && !paused) window.addEventListener('pointermove',watch,{passive:true});
    else window.removeEventListener('pointermove',watch);
  }
  function preference() {
    stop();
    trackPointer();
    motion.hidden=canvas.hidden=live.hidden=quiet.matches;
    if (quiet.matches) {
      canvas.width=canvas.height=live.width=live.height=1;
      window.removeEventListener('scroll',request);
    } else {
      window.addEventListener('scroll',request,{passive:true});
      resize();
    }
  }
  function label() {
    root.toggleAttribute('data-still',paused);
    motion.title=(paused?'Resume':'Pause')+' background animation';
    motion.setAttribute('aria-label',motion.title);
    motion.toggleAttribute('data-paused',paused);
  }
  motion.addEventListener('click',()=>{
    paused=!paused;
    try { localStorage.setItem('og-motion',paused?'paused':'on'); } catch {}
    label();
    trackPointer();
    stop();
    request();
  });
  label();
  const layout=new ResizeObserver(resize);
  for (const el of [header,...sections]) layout.observe(el);
  new MutationObserver(resize).observe(root,{attributes:true,attributeFilter:['data-theme']});
  const busy=new MutationObserver(()=>{ stop(); request(); });
  for (const d of dialogs) busy.observe(d,{attributeFilter:['open']});
  busy.observe(runner,{attributeFilter:['data-running']});
  document.fonts?.ready.then(resize);
  window.addEventListener('resize',resize);
  window.addEventListener('pageshow',resize);
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{ stop(); resize(); });
  if (quiet.addEventListener) quiet.addEventListener('change',preference);
  else quiet.addListener(preference);
  preference();
})();
