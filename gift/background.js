// Static illustration, redrawn only when the viewport changes.
export function drawWinter(ctx, w, h) {
  if (!w || !h) return;
  ctx.save();
  let seed = 2401225;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const between = (a, b) => a + rand() * (b - a);
  const portrait = w < h;
  const unit = Math.min(h, w * 1.55);
  const stops = (grad, list) => {
    for (const [n, c] of list) grad.addColorStop(n, c);
    return grad;
  };
  const gradient = (a, b, list) => stops(ctx.createLinearGradient(0, a, 0, b), list);
  const poly = (color, points) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let k=0; k<points.length; k+=2) ctx.lineTo(points[k], points[k+1]);
    ctx.closePath();
    ctx.fill();
  };
  function glow(x, y, rx, ry, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    ctx.fillStyle = stops(ctx.createRadialGradient(0,0,0,0,0,1), [[0,color],[1,'transparent']]);
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  function spark(x, y, r, c) {
    glow(x,y,r*4,r*4,'#ffd3802b');
    poly(c, [x-r,y, x-.105*r,y-.105*r, x,y-1.4*r, x+.105*r,y-.105*r,
      x+r,y, x+.105*r,y+.105*r, x,y+1.4*r, x-.105*r,y+.105*r]);
  }
  ctx.fillStyle = gradient(0,h,[[0,'#030c1e'],[.27,'#081d36'],[.54,'#12334e'],
    [.72,'#35607a'],[.81,'#65869a'],[1,'#132840']]);
  ctx.fillRect(0,0,w,h);
  glow(w*.46,h*.58,w*.61,h*.53,'#1d778d39');
  glow(w*.18,h*.73,w*.29,h*.17,'#f6ba8552');
  glow(w*.83,h*.70,w*.31,h*.18,'#87bebd4c');
  for (let i=0; i<w*h/2100; i++) {
    const x=rand()*w, y=rand()*h*.73;
    const bright = rand()**6;
    const r = .29 + bright * .91;
    ctx.fillStyle = rand()<.25 ? '#ffe1a9' : '#d8edff';
    ctx.globalAlpha = between(.24,.84);
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    if (bright>.85) glow(x,y,6,6,'#d2eaff52');
  }
  ctx.globalAlpha=1;
  for (const [u,v,r] of [[.09,.34,2.7],[.24,.224,4],[.86,.13,2.1],[.8,.43,3.6],[.94,.29,2.3],[.31,.57,2]]) {
    spark(w*u,h*v,r,'#ffecbfda');
  }
  for (const [u,v,sz] of [[.775,.295,.123],[.113,.444,.072]]) {
    const x=u*w, y=v*h, d=sz*unit;
    const tail=stops(ctx.createLinearGradient(x,y,x+d,y-.48*d),[[0,'#fff2c6'],[.25,'#ffdda978'],[1,'transparent']]);
    poly(tail,[x,y-.75,x+d,y-d*.48,x,y+.75]);
    spark(x,y,2.3,'#fff9e5');
  }

  // Fractal ridgelines with a moonlit slope on each crag.
  function ridge(x0, y0, x1, y1, amplitude, pts) {
    if (x1-x0 < 2) { pts.push(x0,y0); return; }
    const x=(x0+x1)*.5, y=(y0+y1)*.5+between(-amplitude,amplitude);
    ridge(x0,y0,x,y,amplitude*.59,pts);
    ridge(x,y,x1,y1,amplitude*.59,pts);
  }
  function mountains(path, color, snow) {
    const p=[];
    for(let i=2;i<path.length;i+=2) {
      const x0=path[i-2]*w, y0=h*.735+(path[i-1]-.735)*unit;
      const x1=path[i]*w, y1=h*.735+(path[i+1]-.735)*unit;
      ridge(x0,y0,x1,y1,Math.min(unit*.023,(x1-x0)*.12),p);
    }
    poly(color,[...p,w,.86*h,0,.86*h]);
    for(let i=0;i<p.length-2;) {
      const j=Math.min(p.length-2, i+2*Math.floor(between(2,9)));
      const fall=between(.006,.05)*unit;
      const side=p[i+1]>p[j+1]?-1:1;
      const x=p[i]+side*fall*.94, y=Math.max(p[i+1],p[j+1])+fall;
      ctx.globalAlpha=between(.07,.47)*(side===1?.93:.31);
      poly(snow,[...p.slice(i,j+2),x,y]);
      i=j;
    }
    ctx.globalAlpha=1;
  }
  mountains([0,.634,.067,.59,.138,.661,.213,.617,.338,.699,.48,.65,.59,.714,.74,.629,.779,.65,.875,.57,.967,.636,1,.617],
    gradient(h*.58,h*.75,[[0,'#32546f'],[1,'#65889a']]), '#9ac0d0');
  mountains([0,.665,.041,.65,.128,.711,.19,.682,.255,.705,.32,.665,.48,.738,.68,.673,.819,.709,.93,.635,1,.681],
    gradient(h*.65,h*.79,[[0,'#294862'],[1,'#53758b']]), '#85a9be');

  // A tapered fir with irregular boughs and several layers of snow.
  function fir(x, base, height, dark, snow, breadth=.2) {
    const width=height*breadth, top=base-height;
    poly(dark,[x,top,x+width*.069,base,x-width*.069,base]);
    const levels=height<50?6:height<100?9:18;
    for(let i=levels-1; i>=0; i--) {
      const t=i/levels;
      for(const side of [-1,1]) {
        const a=x-side*width*.03, b=top+height*(t*.8+rand()*.023);
        const len=width*(.14+.86*t**.76)*side*between(.76,1.14);
        const down=height*between(.069,.115)+Math.abs(len)*.17;
        const points=[a,b];
        const steps=height<90?3:Math.ceil(4+12*t);
        for(let j=1;j<=steps;j++) {
          const f=j/steps;
          const xx=a+len*f, yy=b+down*(1-(1-f)**1.48);
          points.push(xx,yy+down*between(-.155,.16));
        }
        const low=[];
        for(let j=steps;j>=0;j--) {
          const f=j/steps;
          low.push(a+(f+between(-.05,.12))*len,b+down*(between(1.05,1.6)-.12*f));
        }
        poly(dark,[...points,...low]);
        if(snow && rand()<.93) {
          const strip=[];
          for(let j=steps;j>=0;j--) {
            strip.push(points[j*2],points[j*2+1]+down*between(.12,.52)*(1-j/steps*.74));
          }
          ctx.globalAlpha=between(.33,.76);
          poly(snow,[...points,...strip]);
          ctx.globalAlpha=1;
        }
      }
    }
  }
  function slope(f, color) {
    const p=[];
    for(let i=0;i<=140;i++) p.push(w*i/140,h*f(i/140));
    poly(color,[...p,w,h,0,h]);
  }
  for (let layer=0;layer<2;layer++){
    const dark=['#35566c','#203f59'][layer];
    const terrain=u=>.757+layer*.018+.017*Math.sin(11*u+layer*3)-.033*Math.abs(u-.5);
    slope(terrain,dark);
    for(let x=0;x<w;x+=between(2.5,7.5)){
      const z=between(.023,.047)*unit;
      const base=h*terrain(x/w)+.009*unit;
      poly(dark,[x,base-z,x+z*.145,base,x-z*.145,base]);
    }
  }
  const field=u=>.786+.006*Math.sin(u*12)-.038*(2*u-1)**4;
  const cabinX=w*(portrait ? .124 : .183);
  const cabinY=field(cabinX/w)*h;
  const s=Math.min(unit*.00127,w*.00154);
  for(let x=0;x<w;x+=between(7,16)){
    const side=Math.abs(x/w-.5)*2;
    const z=between(.039,.162)*unit*(.55+side**2);
    fir(x,h*field(x/w)+.01*h,z,'#143049','#7ba1b7',.177);
  }
  slope(field, gradient(h*.75,h,[[0,'#648aac'],[.27,'#3e6385'],[.68,'#162e4c'],[1,'#08162d']]));

  // A pool of warmth around the chalet. Coordinates here are local to the house.
  ctx.save();
  ctx.translate(cabinX,cabinY);
  ctx.scale(s,s);
  glow(0,-19,108,82,'#ffa44b54');
  glow(6,1,94,8,'#03112599');
  for(let i=0;i<24;i++)
    glow(15+Math.sin(i*.2)*2+i*.6,-46-i*1.7,3+i*.72,5+i*.61,'#afc8d70c');
  ctx.fillStyle='#13273c';ctx.fillRect(11,-46,8,31);
  ctx.fillStyle='#c7e2ed';ctx.fillRect(10,-47,10,2);
  poly('#432e2a',[-35,1,-35,-18,-13,-41,9,-19,9,0]);
  poly('#261e24',[9,-19,34,-20,34,-2,9,0]);
  poly('#22374b',[-14,-41,18,-41,41,-18,9,-17]);
  poly('#82a5bd',[-14,-42,18,-42,40,-21,9,-20]);
  poly('#d2e6eb',[-41,-18,-15,-44,19,-43,22,-40,-13,-40,-39,-15]);
  poly('#fff2d3',[-39,-17,-14,-43,11,-18,9,-16,-14,-39,-38,-15]);
  for(const [x,y,d] of [[-26,-14,6],[-4,-14,6],[-15,-24,5],[15,-14,5],[26,-14,5],[-15,-12,6]]){
    glow(x,y,16,18,'#ff7c1bcc');
    ctx.fillStyle='#ffb23e';ctx.fillRect(x-d*.5,y-3,d,7);
    ctx.fillStyle='#fff9ae';ctx.fillRect(x-d*.4,y-2,d*.8,5);
    ctx.fillStyle='#9b481b';ctx.fillRect(x-.42,y-3,.85,7);ctx.fillRect(x-d*.5,y,d,.75);
    glow(x,y,7,8,'#ffeb9555');
  }
  for(let i=-36;i<=36;i+=4){
    const y=i<10?-19-(21-Math.abs(-14-i)):-19;
    glow(i,y,4,4,'#ff8e28ed');
    ctx.fillStyle='#ffe6a1';ctx.fillRect(i,y,1.2,1.2);
  }
  glow(-10,3,46,7,'#ffc86ba6');
  glow(0,-9,57,42,'#ff961926');
  glow(-12,8,22,16,'#ffa34049');
  ctx.restore();
  for(const [u,scale] of [[-.48,.61],[.51,.47],[.66,.69],[.79,.42]]) {
    fir(cabinX+u*s*100,cabinY+4*s,scale*100*s,'#0d253d','#b5d3e3');
  }
  slope(u=>.853+.019*Math.cos(8*u+.24)-.04*(2*u-1)**4,
    gradient(h*.81,h,[[0,'#446988'],[.34,'#254563'],[1,'#08182e']]));
  for(let j=0;j<400;j++) {
    const x=rand()*w,y=h*between(.83,1);
    ctx.fillStyle=rand()<.5?'#98c3d322':'#00112522';
    ctx.fillRect(x,y,rand()**3*unit*.035,between(.3,1.4));
  }
  for(const side of [-1,1]){
    const edge=side<0?0:w;
    const k=side<0 && portrait ? .24 : 1;
    for(let i=0;i<12;i++){
      const u=between(0,side<0 ? .13 : .21)*k;
      const z=unit*between(.09,.31)*(1.12-u*2.5);
      const x=edge-side*w*u;
      const treeX=side<0 ? Math.min(x,cabinX-38*s-z*.19) : x;
      fir(treeX,h*(.827+u*.31),z,'#0c233c','#779cb8');
    }
    for(const [u,v,z] of [[.029,.92,.44],[.104,.962,.263],[.009,1.09,.36]]) {
      const x=edge-side*w*u*k;
      const treeX=side<0 ? Math.min(x,cabinX-35*s-unit*z*.21) : x;
      fir(treeX,h*v,unit*z*(side===1?1.1:1),'#06182e','#7494b7',.215);
    }
  }
  const vignette=stops(ctx.createRadialGradient(w*.5,h*.52,.16*unit,w*.5,h*.52,.65*Math.max(w,h)),
    [[0,'transparent'],[1,'#01081975']]);
  ctx.fillStyle=vignette; ctx.fillRect(0,0,w,h);
  ctx.fillStyle=gradient(h*.82,h,[[0,'transparent'],[1,'#030e22db']]);
  ctx.fillRect(0,h*.82,w,h*.18);
  ctx.restore();
}
