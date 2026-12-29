// A movable halftone screen over the original profile photograph.
(() => {
  const figure = document.querySelector('.portrait');
  const photo = figure.querySelector('img');
  const output = figure.querySelector('canvas');
  const slider = figure.querySelector('input');
  const ctx = output.getContext('2d');
  const width = 610, height = 510;
  const contour = new Path2D('M0 800L0 746Q22 710 63 690L142 651Q175 636 226 631L254 626L285 609 302 571 316 547 320 521Q297 496 292 433Q256 399 268 374Q274 365 291 374L285 335Q264 275 267 253Q272 206 321 176Q329 156 356 151Q406 116 467 160Q515 165 530 215Q556 262 544 330L542 366Q553 355 556 370Q559 385 544 424Q540 516 509 551L537 589 603 606 663 629Q678 631 690 649Q765 670 824 738L824 800Z');
  function layer(scale) {
    const el = document.createElement('canvas');
    el.width = width*scale; el.height = height*scale;
    const c = el.getContext('2d', {willReadFrequently:true});
    c.scale(scale,scale); return c;
  }
  const subject = layer(2), dots = layer(2);
  let background, pixels, last = -1;
  function randomSequence() {
    let s = 799;
    return () => ((s = (Math.imul(s, 1664525)+1013904223)>>>0)/4294967296);
  }
  const clamp = x => Math.min(1, Math.max(0,x));
  function prepare() {
    const backdrop = layer(2);
    const blue = getComputedStyle(document.documentElement).getPropertyValue('--blue');
    const rand = randomSequence();
    backdrop.fillStyle = blue;
    for(let y=17;y<height-20;y+=14) for(let x=12;x<width-10;x+=14){
      const d=Math.hypot((x-320)/303,(y-265)/263);
      backdrop.globalAlpha=.37*clamp((1.13-d)*3);
      backdrop.fillRect(x,y,1.5,1.5);
    }
    // A projection of a folded surface behind the silhouette.
    for (let i=0;i<53;i++) for(let j=0;j<158;j++) {
      const t = i/52, a=j/157;
      const x = 610*a + 20*Math.sin(t*4+a*7);
      const y = 293-75*a+88*Math.sin(a*8.8 - .5 + 1.4*t) + (t-.5)*97 + 40*Math.cos(6*a + 3*t);
      const size = .45+1.35*Math.pow(Math.sin(t*Math.PI),.6);
      backdrop.globalAlpha = clamp(Math.min(a,1-a)*8)*clamp(Math.min(x,610-x)/80)*(.16+.69*Math.sin(t*Math.PI));
      backdrop.fillRect(x,y,size,size);
    }
    for (let i=0;i<1600;i++){
      const a=rand()*Math.PI*2, r=60+rand()*188;
      const x=322+r*Math.cos(a), y=272+r*Math.sin(a);
      const size=rand()**4*3.8+.8;
      backdrop.globalAlpha=rand()*.78*clamp((y-22)/75)*clamp((479-y)/70);
      backdrop.fillRect(x,y,size,size);
    }
    background=backdrop.canvas;
    dots.clearRect(0,0,width,height);
    dots.fillStyle = blue;
    for(let y=0;y<height;y+=4) for(let x=0;x<width;x+=4){
      const k=(y*width+x)*4;
      if(pixels[k+3]<10)continue;
      const tone=1-pixels[k]/255;
      const dissolve=clamp((x-386)/155 + (y-380>0?(y-380)/165:0));
      const scatter=dissolve**2;
      const size=(.38+3.92*tone)*(.87+rand()*.24);
      dots.globalAlpha=clamp((478-y)/80)*clamp((560-x)/95)*(1-.53*dissolve);
      if(rand()>.28*scatter)dots.fillRect(x+scatter*(rand()-.33)*90,y+scatter*(rand()-.65)*88,size,size);
    }
    last=-1; draw();
  }
  function draw(){
    const edge = Number(slider.value)*width/100;
    if (edge===last) return;
    last=edge;
    figure.style.setProperty('--split', slider.value+'%');
    ctx.save();ctx.scale(2,2);
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(background,0,0,width,height);
    ctx.save(); ctx.beginPath();ctx.rect(edge,0,width-edge,height);ctx.clip();
    ctx.drawImage(dots.canvas,0,0,width,height);ctx.restore();
    ctx.save();ctx.beginPath();ctx.rect(0,0,edge,height);ctx.clip();
    ctx.drawImage(subject.canvas,0,0,width,height);ctx.restore();
    ctx.restore();
  }
  function init() {
    if (!photo.naturalWidth || !ctx) return;
    subject.save();subject.translate(8,-55);subject.scale(.71,.71);
    subject.clip(contour);
    subject.filter='grayscale(1) contrast(1.09) brightness(1.12)';
    subject.drawImage(photo,0,0);subject.restore();
    const source=layer(1);source.drawImage(subject.canvas,0,0,width,height);
    pixels=source.getImageData(0,0,width,height).data;
    subject.globalCompositeOperation='destination-in';
    const fade=subject.createLinearGradient(0,396,0,478);
    fade.addColorStop(0,'black');fade.addColorStop(.99,'transparent');
    subject.fillStyle=fade;subject.fillRect(0,0,width,height);
    const sides=subject.createLinearGradient(0,0,width,0);
    for(const [p,color] of [[0,'transparent'],[.24,'black'],[.76,'black'],[1,'transparent']]) sides.addColorStop(p,color);
    subject.fillStyle=sides;subject.fillRect(0,0,width,height);
    prepare();figure.classList.add('ready');slider.hidden=false;
    slider.oninput=draw;
    new MutationObserver(prepare).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  }
  if(photo.complete)init();else photo.addEventListener('load',init,{once:true});
})();
