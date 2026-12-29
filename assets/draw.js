// Parametric studies for the three research areas. No external canvas dependencies.
(() => {
  const { sin, cos, PI, exp } = Math;
  const tau = PI * 2;
  const drawings = document.querySelectorAll('canvas[data-art]');
  function draw(canvas) {
    const { width, height } = canvas.getBoundingClientRect();
    if (!(width && height)) return;
    const ratio = Math.max(2, Math.min(3, window.devicePixelRatio));
    const scale = Math.min(width / 300, height / 130) * ratio;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const blue = getComputedStyle(canvas).getPropertyValue('--blue').trim();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = ctx.strokeStyle = blue || '#224ded';
    ctx.lineJoin = ctx.lineCap = 'round';
    function stroke(points, thickness = .7, opacity = 1, hide = false) {
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      if (hide) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.lineWidth = thickness;
      ctx.globalAlpha = opacity;
      ctx.stroke();
    }
    function dot(x, y, radius, alpha = 1) {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, tau);
      ctx.fill();
    }
    if (canvas.dataset.art === 'trust') {
      // A trefoil traced by a family of spiraling curves.
      const knot = (t, a) => {
        const x = sin(t) + 2 * sin(2*t), y = cos(t) - 2 * cos(2*t);
        const nx = sin(t) - 4 * sin(2*t), ny = cos(t) + 4 * cos(2*t);
        const r = .65 * cos(a) / Math.hypot(nx, ny);
        return [(x + nx*r) * 26, (y + ny*r + .46) * 18.25, -sin(3*t)];
      };
      const steps = 132;
      const curves = Array.from({length:steps + 1}, (_,i) =>
        Array.from({length:17}, (_,j) => knot(tau*i/steps, j*PI/16)));
      const strips = curves.slice(1).map((next,i)=>[curves[i], next]);
      strips.sort(([a],[b])=>a[0][2]-b[0][2]);
      for (const [a,b] of strips) {
        stroke([a[0],b[0],b[16],a[16],a[0]], .45,.55,true);
        for(let j=0;j<=16;j++) stroke([a[j],b[j]], j%16 ? .68 : 1,.93);
      }
    } else if (canvas.dataset.art === 'language') {
      const wave = (u, v) => {
        const spread = exp(-5*u*u);
        const envelope = exp(-3.7*u*u);
        const angle = 8.8*u - 1.85*v + .6;
        return [u*142, envelope*(46*sin(angle) + 14*v) + 7*spread*cos(13*u+v)];
      };
      for(let i = -25; i<=25; i++) {
        const x = i*5.4;
        const height = 7+44*exp(-.00022*x*x);
        for(let y=-48;y<=48;y+=5.4) if(Math.abs(y)<height) dot(x, y, .67, .22);
      }
      for(let j=0; j<=28; j++) {
        const v = j/14 - 1;
        const points = Array.from({length:181},(_,i)=>wave(i/90-1,v));
        stroke(points, j%7===0 ? 1.1:.67, .87);
      }
      for(const [u,v] of [[-.62,-1],[-.38,.85],[-.1,-1],[.12,-.75],[.54,.5],[.76,1]]) {
        const [x,y]=wave(u,v);
        dot(x,y,2.45);
      }
    } else if(canvas.dataset.art === 'vision') {
      // Project a stack of image planes and a response surface.
      const xy = (u,v,h=0) => [(u-v)*55, 3 + u*15 + v*24 - h];
      const bump = (u,v) => 48*exp(-6*(u+.21)**2-8*(v+.15)**2) +
        30*exp(-11*(u-.48)**2-19*(v+.35)**2) +
        18*exp(-12*(u-.43)**2-10*(v-.5)**2);
      const rim = [[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]];
      for(const h of [-19,-10]){
        stroke(rim.map(([u,v])=>xy(u,v,h)),.95,.85,true);
        for(let i=0;i<=34;i++)for(let j=0;j<=34;j++){
          dot(...xy(i/17-1,j/17-1,h),.7,.45);
        }
      }
      const n = 34, project = (i,j) => {
        const u=2*i/n-1, v=2*j/n-1;
        return xy(u,v,bump(u,v));
      };
      for (let i=0;i<n;i++) {
        const a = Array.from({length:n+1},(_,j)=>project(i,j));
        const b = Array.from({length:n+1},(_,j)=>project(i+1,j));
        stroke([...a,...b.slice().reverse(),a[0]],.64,.95,true);
        for (let j=0;j<=n;j++)stroke([a[j],b[j]],.73,.94);
      }
      for(const [i,j] of [[0,n],[n,n],[n,0]]) dot(...project(i,j),2.3);
    }
  }
  const paint = () => drawings.forEach(draw);
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  const observer = new ResizeObserver(entries=>entries.forEach(entry=>draw(entry.target)));
  drawings.forEach(c=>observer.observe(c));
})();
