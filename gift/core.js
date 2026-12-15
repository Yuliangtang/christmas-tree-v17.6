// Three.js particle motion, configuration, candy canes and lighting adapted from
// Hwescon/christmas-tree-v17.6 (v17.6.5-m), index.html at e9968a1.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { drawWinter } from './background.js';
const $ = id => document.getElementById(id);
const IS_MOBILE = matchMedia('(max-width:760px),(pointer:coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
        let CONFIG = {
            colors: { bg: 0x000000, champagneGold: 0xffcb67, deepGreen: 0x095340, accentRed: 0xc10c1b },
            particles: { count: 1500, dustCount: 2500, treeHeight: 24, treeRadius: 8.45 },
            snow: { count: 1500, range: 70, speed: 3.5, sizeBase: 0.12, sizeVar: 0.1 }, 
            camera: { z: 50 },
            interaction: { rotationSpeed: 1.4, grabRadius: 0.25 }
        };

        const STATE = { mode: 'TREE', focusTarget: null, focusType: 0, hand: { detected: false, x: 0, y: 0 }, rotation: { x: 0, y: 0 }, uiVisible: true, cameraVisible: true };
let scene, camera, renderer, mainGroup, particleSystem=[],caneTexture;
        function setupEnvironment() { const p=new THREE.PMREMGenerator(renderer); const room=new RoomEnvironment(); scene.environment=p.fromScene(room,0.04).texture; room.dispose(); p.dispose(); }
        function setupLights() { scene.add(new THREE.AmbientLight(0xffffff,0.6)); const i=new THREE.PointLight(0xffaa00,2,20); i.position.set(0,5,0); mainGroup.add(i); const s1=new THREE.SpotLight(0xffcc66,1200); s1.position.set(30,40,40); s1.angle=0.5; s1.penumbra=0.5; scene.add(s1); const s2=new THREE.SpotLight(0x6688ff,600); s2.position.set(-30,20,-30); scene.add(s2); const f=new THREE.DirectionalLight(0xffeebb,0.8); f.position.set(0,0,50); scene.add(f); }
        function createTextures() { const c=document.createElement('canvas'); c.width=128; c.height=128; const x=c.getContext('2d'); x.fillStyle='#ffffff'; x.fillRect(0,0,128,128); x.fillStyle='#880000'; x.beginPath(); for(let i=-128;i<256;i+=32){x.moveTo(i,0);x.lineTo(i+32,128);x.lineTo(i+16,128);x.lineTo(i-16,0);} x.fill(); caneTexture=new THREE.CanvasTexture(c); caneTexture.wrapS=caneTexture.wrapT=THREE.RepeatWrapping; caneTexture.repeat.set(3,3); }
        class Particle {
            constructor(m,t,d=false){this.mesh=m;this.type=t;this.isDust=d;this.posTree=new THREE.Vector3();this.posScatter=new THREE.Vector3();this.baseScale=m.scale.x;this.photoId=null;const s=(t==='PHOTO')?0.3:2.0;this.spinSpeed=new THREE.Vector3((Math.random()-0.5)*s,(Math.random()-0.5)*s,(Math.random()-0.5)*s);this.calcPos();}
            calcPos(){const h=CONFIG.particles.treeHeight;let t=1-Math.pow(Math.random(),0.63);const y=(t*h)-(h/2);let rm=Math.max(0.5,CONFIG.particles.treeRadius*(1.0-t));const a=t*50*Math.PI+Math.random()*Math.PI;const r=rm*(0.76+Math.random()*0.26);this.posTree.set(Math.cos(a)*r,y,Math.sin(a)*r);let rs=this.isDust?(12+Math.random()*20):(8+Math.random()*12);const th=Math.random()*Math.PI*2,ph=Math.acos(2*Math.random()-1);this.posScatter.set(rs*Math.sin(ph)*Math.cos(th),rs*Math.sin(ph)*Math.sin(th),rs*Math.cos(ph));}
            update(dt,mode){
                let tg=this.posTree; if(mode==='SCATTER')tg=this.posScatter;
                const ls=4.5; this.mesh.position.lerp(tg,ls*dt);
                if(mode==='SCATTER'){this.mesh.rotation.x+=this.spinSpeed.x*dt;this.mesh.rotation.y+=this.spinSpeed.y*dt;this.mesh.rotation.z+=this.spinSpeed.z*dt;}else if(mode==='TREE'){this.mesh.rotation.x=THREE.MathUtils.lerp(this.mesh.rotation.x,0,dt);this.mesh.rotation.z=THREE.MathUtils.lerp(this.mesh.rotation.z,0,dt);this.mesh.rotation.y+=0.5*dt;}
            }
        }
        function createParticles() {
            const sg=new THREE.SphereGeometry(0.5,16,12); const bg=new THREE.BoxGeometry(0.7,0.7,0.7); const c=new THREE.CatmullRomCurve3([new THREE.Vector3(0,-0.5,0),new THREE.Vector3(0,0.3,0),new THREE.Vector3(0.1,0.5,0),new THREE.Vector3(0.3,0.4,0)]); const cg=new THREE.TubeGeometry(c,16,0.08,8,false);
            const gm=new THREE.MeshStandardMaterial({color:CONFIG.colors.champagneGold,metalness:.8,roughness:.21,envMapIntensity:1.4,emissive:0x443300,emissiveIntensity:0.3});
            const grm=new THREE.MeshStandardMaterial({color:CONFIG.colors.deepGreen,metalness:0.2,roughness:0.8,emissive:0x002200,emissiveIntensity:0.2});
            const rm=new THREE.MeshPhysicalMaterial({color:CONFIG.colors.accentRed,metalness:0.3,roughness:0.2,clearcoat:1,emissive:0x410004});
            const cm=new THREE.MeshStandardMaterial({map:caneTexture,roughness:0.4});
  const kinds = {BOX:[bg,grm],GOLD_BOX:[bg,gm],GOLD_SPHERE:[sg,gm],RED:[sg,rm],CANE:[cg,cm]};
  for(const [key,[shape,material]] of Object.entries(kinds)){
    const batch = new THREE.InstancedMesh(shape,material,2100);
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batch.frustumCulled=false;
    batch.count=0;
    batches[key]=batch;
    mainGroup.add(batch);
  }
  populate();
}
const batches={};
const rand=Math.random, tau=Math.PI*2;
function populate(){
  particleSystem=[];
  for(let i=0;i<2100;i++){
    const r=rand();
    const type=r<.44?'BOX':r<.6?'GOLD_BOX':r<.83?'GOLD_SPHERE':r<.96?'RED':'CANE';
    const m=new THREE.Object3D();
    let s=.39+rand()*.67;
    if(type==='RED') s*=1.3;
    if(type==='BOX') s*=1.28;
    if(type==='CANE')s*=1.18;
    m.scale.setScalar(s);
    m.rotation.set(rand()*6,rand()*6,rand()*6);
    const part=new Particle(m,type);
    m.position.copy(part.posTree);
    if(type==='RED'||type==='CANE'){
      m.position.x*=1.06;m.position.z*=1.06;
      part.posTree.copy(m.position);
    }
    particleSystem.push(part);
  }
}

const sky=$('sky').getContext('2d'), ink=$('lights').getContext('2d');
let w,h,cx,cy,unit,zoom=1,time=0,alpha=1,gl=false;
const {sin,cos,PI,min,max}=Math;
const snow=Array.from({length:660},()=>({x:rand(),y:rand(),s:rand(),phase:tau*rand()}));
const lights=Array.from({length:1900},(_,i)=>{
  const t=i<660? i/660 : Math.sqrt(rand()), a=i<660? t*tau*4.65:rand()*tau;
  const r=i<660? t*8.92+.32:t*(6+rand()*3.2)+.28;
  const p=new Particle(new THREE.Object3D(),'LIGHT',true);
  p.posTree.set(r*cos(a),11.9-t*23.7,r*sin(a));
  p.mesh.position.copy(p.posTree);
  return p;
});
function glowSprite(rgb){
  const c=document.createElement('canvas');c.width=c.height=96;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [t,v] of [[0,1],[.06,.84],[.19,.4],[.43,.13],[1,0]])g.addColorStop(t,'rgba('+rgb+','+v+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96);return c;
}
const gold=glowSprite('255,167,49'),ice=glowSprite('206,233,255');
function halo(x,y,r,source=gold,ctx=ink){ctx.drawImage(source,x-r,y-r,2*r,2*r)}
function sparkle(x,y,r){
  ink.beginPath();ink.moveTo(x,y-r);ink.lineTo(x+.12*r,y-.1*r);ink.lineTo(x+r*.72,y);
  ink.lineTo(x+.12*r,y+.1*r);ink.lineTo(x,y+r);ink.lineTo(x-.12*r,y+.1*r);
  ink.lineTo(x-r*.72,y);ink.lineTo(x-.12*r,y-.1*r);ink.fill();
}
function star(x,y,r){
  ink.save();ink.translate(x,y);
  ink.globalCompositeOperation='lighter';ink.globalAlpha=alpha*(.79+.11*sin(time*2));
  halo(0,0,r*4.4);halo(0,0,r*2.5);
  ink.scale(1,.04);halo(0,0,r*3.5);ink.scale(1,25);
  ink.globalCompositeOperation='source-over';ink.globalAlpha=alpha;
  const points=Array.from({length:10},(_,i)=>[sin(i*PI/5)*r*(i%2?.45:1),-cos(i*PI/5)*r*(i%2?.45:1)]);
  const colors=['#fffbd2','#ffc94d','#ffef9b','#ed8c16','#fff3ad','#ee9d20','#ffdc64','#fff4b6','#ffb521','#fffad2'];
  for(let i=0;i<10;i++){
    ink.fillStyle=ink.strokeStyle=colors[i];ink.lineWidth=.65;ink.beginPath();ink.moveTo(0,0);
    ink.lineTo(...points[i]);ink.lineTo(...points[(i+1)%10]);ink.closePath();ink.fill();ink.stroke();
  }
  ink.beginPath();points.forEach(p=>ink.lineTo(...p));ink.closePath();ink.strokeStyle='#fff7c5';ink.lineWidth=1.35;ink.stroke();
  ink.globalCompositeOperation='lighter';halo(0,0,r*.85);ink.fillStyle='#fffde3';sparkle(0,0,r*.46);ink.restore();
}
function resize(){
  const rect=$('stage').getBoundingClientRect();
  w=rect.width;h=rect.height;
  if(!w||!h)return;
  const dpr=min(devicePixelRatio||1,IS_MOBILE?2:1.65);
  for(const ctx of [sky,ink]){
    ctx.canvas.width=Math.round(w*dpr);ctx.canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  const top=$('title').getBoundingClientRect().bottom;
  const bottom=document.querySelector('nav').getBoundingClientRect().top;
  let lo=top?top+min(25,h*.03):h*.07,hi=bottom?bottom-min(12,h*.014):h*.92;
  const fit=min(w/20.8,max(h*.32,hi-lo)/30.8);
  cx=w*.5;cy=(lo+hi)*.5-.35*fit;unit=fit*zoom;
  drawWinter(sky,w,h);
  sky.save();sky.translate(cx,cy+fit*12.5);sky.scale(fit,fit*.24);
  const shade=sky.createRadialGradient(0,0,0,0,0,11);
  shade.addColorStop(0,'#020c17ee');shade.addColorStop(.6,'#0413229c');shade.addColorStop(1,'#04132200');
  sky.fillStyle=shade;sky.fillRect(-11,-11,22,22);sky.restore();
  if(renderer)renderer.setSize(w,h,false);
  projection();
}
function projection(){
  camera.aspect=w/h;
  camera.fov=Math.atan(h/(2*unit*CONFIG.camera.z))*360/PI;
  camera.setViewOffset(w,h,0,h/2-cy,w,h);camera.updateProjectionMatrix();
}
function project(p){
  const e=mainGroup.matrixWorld.elements;
  const x=e[0]*p.x+e[4]*p.y+e[8]*p.z, y=e[1]*p.x+e[5]*p.y+e[9]*p.z,z=e[2]*p.x+e[6]*p.y+e[10]*p.z;
  const k=unit*50/(50-z);
  return {x:cx+x*k,y:cy-y*k,z,k};
}
function drawLights(dt){
  ink.save();ink.globalCompositeOperation='lighter';
  let previous;
  for(let i=0;i<lights.length;i++){
    const part=lights[i];part.update(dt,STATE.mode);
    const pos=project(part.mesh.position),{x,y,z,k}=pos;
    if(x<-40||x>w+40||y<-40||y>h+40){previous=null;continue}
    const a=.68+.32*sin(time*(1.3+i%4*.3)+i*4.1);
    const strand=i<660;
    const depth=1-(z<-.2?.87:0)*alpha;
    if(strand&&previous&&alpha>.16){
      ink.strokeStyle='#ffce70';ink.globalAlpha=alpha*.67*depth;
      ink.lineWidth=max(.6,k*.046);ink.beginPath();ink.moveTo(previous.x,previous.y);ink.lineTo(x,y);ink.stroke();
    }
    previous=pos;
    if(strand&&i%3!==0&&alpha>.5)continue;
    ink.globalAlpha=depth*(strand?.86:.77)*a;
    const r=k*(strand?.101:(.025+i%7*.009));
    if(strand||i%4===0)halo(x,y,r*8.8);
    ink.fillStyle=i%5===0?'#ffbf65':'#fff3c5';
    ink.beginPath();ink.arc(x,y,max(.45,r),0,tau);ink.fill();
    if(i%23===0&&a>.65)sparkle(x,y,r*6*(a-.6)*2.5);
  }
  ink.restore();
  if(alpha>.01){
    const {x,y,k}=project({x:0,y:13.5,z:0});
    star(x,y,k*1.78);
    ink.save();ink.globalCompositeOperation='lighter';
    for(let i=0;i<170;i++){
      const a=i*2.4+time*.1,rad=unit*(4+6*(i%35/35));
      const px=cx+rad*cos(a),py=cy+unit*12.6+rad*.195*sin(a);
      ink.fillStyle='#ffd781';ink.globalAlpha=alpha*(.5+.4*sin(time+i));halo(px,py,unit*.48);sparkle(px,py,unit*(.07+.045*(i%4)));
    }ink.restore();
  }
}
function snowfall(dt){
  ink.save();ink.fillStyle='#eeffff';
  const count=+controls.snow.value*(IS_MOBILE?3.8:6.6);
  for(let i=0;i<count;i++){
    const f=snow[i];f.y=(f.y+dt*(.011+f.s*.052))%1;
    const x=f.x*(w+60)-30+sin(time*.63+f.phase)*(8+f.s*10),y=f.y*(h+20)-10;
    const r=(.48+f.s*f.s*1.8)*(IS_MOBILE?.76:1);
    ink.globalAlpha=(.33+.45*f.s+.18*sin(f.phase+time))*(Math.abs(x-cx)<unit*8?.65:1);
    if(f.s>.94)halo(x,y,r*4.5,ice);
    if(i%16===2){sparkle(x,y,r*3)}else{ink.beginPath();ink.arc(x,y,r,0,tau);ink.fill()}
  }
  ink.restore();
}
// On browsers without GPU support, project the same particles onto Canvas.
const sprites={};
function bead(type){
  const c=document.createElement('canvas');c.width=c.height=48;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(16,12,1,24,22,24);
  const reds=type==='RED', green=type==='BOX';
  const colors=reds?['#fff3d7','#fc5452','#bd1225','#7e0611','#f94835']:green?['#72b781','#148361','#0a4438','#062922','#205242']:['#fffbd2','#ffe391','#cc8a1e','#7f4210','#f7af4f'];
  colors.forEach((c,i)=>g.addColorStop([0,.18,.59,.8,1][i],c));
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(24,24,23,0,tau);ctx.fill();return c;
}
function renderBeads(){
  const count=+controls.density.value;
  const beads=particleSystem.slice(0,count).map(p=>({...project(p.mesh.position),p})).sort((a,b)=>a.z-b.z);
  for(const {x,y,p,k} of beads){
    const r=k*p.baseScale*.54;const spr=sprites[p.type]??=bead(p.type);
    ink.drawImage(spr,x-r,y-r,r*2,r*2);
  }
}
const controls={density:$('density'),snow:$('snow'),speed:$('speed')};
const photos=[];
let focus=-1;
function renderPhotos(){
  photos.forEach((img,i)=>{
    const a=i*2.4+STATE.rotation.y;
    const t=.28+(i*.38%1)*.62, r=t*9+.5;
    let {x,y,z,k}=project({x:r*cos(a-STATE.rotation.y),y:12-24*t,z:r*sin(a-STATE.rotation.y)});
    if(z<0&&alpha>.5)return;
    const size=k*(alpha*2.6+(1-alpha)*5);
    const width=size*min(1,img.width/img.height),height=size*min(1,img.height/img.width);
    ink.fillStyle='#f3d999';ink.fillRect(x-width/2-2,y-height/2-2,width+4,height+4);
    ink.drawImage(img,x-width/2,y-height/2,width,height);
  });
  if(focus>=0&&photos[focus]){
    const img=photos[focus],k=min(w*.81/img.width,h*.5/img.height);
    ink.fillStyle='#021222bd';ink.fillRect(0,0,w,h);ink.fillStyle='#fff4d4';
    const x=cx-img.width*k/2,y=cy-img.height*k/2;
    ink.fillRect(x-6,y-6,img.width*k+12,img.height*k+12);
    ink.drawImage(img,x,y,img.width*k,img.height*k);
  }
}
export function setMode(mode){
  focus=-1;STATE.mode=mode;
  const tree=mode==='TREE',btn=$('scatter');
  btn.querySelector('span').textContent=tree?'散开':'聚合';
  btn.querySelector('use').setAttribute('href',tree?'#spark':'#pine');
  $('tip').textContent=tree?'拖动旋转  ·  轻点圣诞树，让星光散开':'轻点星光，重新点亮圣诞树';
}
export function toggle(){
  if(focus>=0&&focus<photos.length-1){focus++;return}
  setMode(STATE.mode==='TREE'&&focus===-1?'SCATTER':'TREE');
}
export function viewPhotos(){
  if(photos.length){setMode('SCATTER');focus=0;$('tip').textContent=photos.length>1?'轻点查看下一张  ·  聚合返回':'轻点照片返回'}
  return photos.length;
}
export function addPhoto(img){photos.push(img)}
export function clearPhotos(){photos.length=0;setMode('TREE')}
export function turn(x,y){STATE.rotation.y+=x;STATE.rotation.x=max(-.85,min(.85,STATE.rotation.x+y))}
let prior=0;
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden||!w||!h)return;
  if(now-prior<1000/(calm?25:60)-1)return;
  const dt=min(.065,(now-prior)/1000);prior=now;time+=dt*(calm?.22:1);
  alpha+=((STATE.mode==='TREE'?1:0)-alpha)*min(1,dt*5.2);
  STATE.rotation.y+=dt*(+controls.speed.value)*.0045*(STATE.mode==='TREE'?1:.55);
  if(STATE.mode==='TREE') STATE.rotation.x*=1-dt*1.45;
  mainGroup.rotation.set(STATE.rotation.x,STATE.rotation.y,0);mainGroup.updateMatrixWorld();
  ink.clearRect(0,0,w,h);
  for(const b of Object.values(batches))b.count=0;
  const count=+controls.density.value;
  for(let i=0;i<count;i++){
    const p=particleSystem[i];p.update(dt,STATE.mode);
    if(gl){
      const b=batches[p.type];p.mesh.updateMatrix();
      b.setMatrixAt(b.count++,p.mesh.matrix);
    }
  }
  if(gl){
    for(const b of Object.values(batches))b.instanceMatrix.needsUpdate=true;
    renderer.render(scene,camera);
  }else renderBeads();
  drawLights(dt);snowfall(dt);if(photos.length)renderPhotos();
}
export function startTree(){
  scene=new THREE.Scene();mainGroup=new THREE.Group();scene.add(mainGroup);
  camera=new THREE.PerspectiveCamera(42,1,.1,200);camera.position.set(0,0,CONFIG.camera.z);
  if(IS_MOBILE) controls.density.value=1100;
  if(calm) controls.speed.value=0;
  try{
    renderer=new THREE.WebGLRenderer({canvas:$('tree'),alpha:true,antialias:true,powerPreference:'high-performance'});
    renderer.setPixelRatio(min(devicePixelRatio||1,IS_MOBILE?1.6:1.5));
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.47;
    setupEnvironment();setupLights();gl=true;
    $('tree').addEventListener('webglcontextlost',e=>{e.preventDefault();gl=false;$('tree').hidden=true});
    $('tree').addEventListener('webglcontextrestored',()=>{setupEnvironment();gl=true;$('tree').hidden=false});
  }catch(e){console.info('Canvas fallback',e.message);gl=false;}
  createTextures();createParticles();
  window.addEventListener('resize',resize);document.fonts.ready.then(resize);
  new ResizeObserver(resize).observe($('title'));
  const surface=$('stage'),ptrs=new Map();
  let pinch=0,tap=false;
  surface.addEventListener('pointerdown',e=>{
    ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});
    surface.setPointerCapture(e.pointerId);tap=ptrs.size===1;
  });
  surface.addEventListener('pointermove',e=>{
    const p=ptrs.get(e.pointerId);if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(Math.hypot(p.x-p.ox,p.y-p.oy)>6)tap=false;
    if(ptrs.size===1)turn(dx*.006,dy*.005);
    else if(ptrs.size===2){
      const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);
      if(pinch){let old=zoom;zoom=max(.6,min(1.85,zoom*d/pinch));unit*=zoom/old;projection()}
      pinch=d;
    }
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,e=>{
    if(!ptrs.delete(e.pointerId))return;
    if(ptrs.size<2)pinch=0;
    if(event==='pointerup'&&tap)toggle();tap=false;
  });
  $('scatter').onclick=()=>setMode(STATE.mode==='TREE'?'SCATTER':'TREE');
  resize();setMode('TREE');requestAnimationFrame(frame);
}
