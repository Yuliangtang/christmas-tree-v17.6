import {startTree,setMode,turn,addPhoto,viewPhotos,clearPhotos} from './core.js';
import {createMusicBox} from './music.js';
const site='https://yuliangtang.github.io/christmas-tree-v17.6/';
const $=id=>document.getElementById(id);
let toastTimer;
function toast(text){
  $('toast').textContent=text;$('toast').style.opacity=1;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.opacity=0,3500);
}
function modal(id){
  const d=$(id);
  if(d.showModal)d.showModal();else d.setAttribute('open','');
  d.scrollTop=0;
}
function close(d){if(d.close)d.close();else d.removeAttribute('open')}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>close(b.closest('dialog')));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom||e.clientY<r.top)close(d);
}));
$('open').onclick=()=>modal('letter');
$('settings').onclick=()=>modal('options');
function clean(on){
  if(on)stopCamera();
  document.querySelector('main').classList.toggle('clean',on);
  $('restore').hidden=!on;
}
$('hide').onclick=()=>{close($('options'));clean(true)};
$('restore').onclick=()=>clean(false);
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement);
  }catch{clean(true)}
};
const inputs=['words','salute','bodyText'].map($),fields=['wish','dear','message'].map($);
const defaults=fields.map(el=>el.textContent);
const values=()=>inputs.map((el,i)=>el.value.trim()||defaults[i]);
const prefsKey='tree-gift-17-6';
function apply(){
  const data=values();fields.forEach((el,i)=>el.textContent=data[i]);
  if(!location.hash.startsWith('#gift='))try{localStorage.setItem(prefsKey,JSON.stringify(data))}catch{}
}
function load(){
  let texts=defaults;
  try{
    const hash=location.hash.slice(6).replace(/-/g,'+').replace(/_/g,'/');
    const val=location.hash.startsWith('#gift=')?new TextDecoder().decode(Uint8Array.from(atob(hash),ch=>ch.charCodeAt(0))):localStorage.getItem(prefsKey);
    if(val)texts=JSON.parse(val);
  }catch{}
  inputs.forEach((el,i)=>{el.value=typeof texts?.[i]==='string'?texts[i].slice(0,el.maxLength):defaults[i];el.oninput=apply});
  apply();
}
load();window.addEventListener('hashchange',load);
$('share').onclick=async()=>{
  const bytes=new TextEncoder().encode(JSON.stringify(values()));
  const hash=btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const link=site+'#gift='+hash;
  try{
    await navigator.clipboard.writeText(link);
    $('share').textContent='祝福链接已复制';
    setTimeout(()=>$('share').textContent='复制专属祝福链接',2400);
  }catch{
    const area=$('copy').querySelector('textarea');area.value=link;modal('copy');area.focus();area.select();
  }
};

const box=createMusicBox(),audio=new Audio();
audio.loop=true;
let playing=false;
function volume(){audio.volume=+$('volume').value/100;box.setVolume(audio.volume)}
volume();$('volume').oninput=volume;
async function play(on){
  try{
    if(!on){box.pause();audio.pause()}
    else if(audio.src)await audio.play();
    else await box.play();
    playing=on;
  }catch{playing=false;toast('这段音乐无法播放，请试试八音盒或其他音频')}
  const b=$('music');b.ariaPressed=String(playing);b.setAttribute('aria-pressed',playing);
  b.title=playing?'暂停音乐':'播放音乐';b.setAttribute('aria-label',b.title);
}
$('music').onclick=()=>play(!playing);
function useAudio(file){
  play(false);if(audio.src)URL.revokeObjectURL(audio.src);
  if(file)audio.src=URL.createObjectURL(file);else audio.removeAttribute('src');
}
function storeMedia(key,media){
  if(!db)return;
  try{db.transaction('media','readwrite').objectStore('media').put(media,key)}catch{}
}
let db,selected=[],busy=false;
function mediaReady(){
  return new Promise(resolve=>{
    let q;
    try{q=indexedDB.open('Tree-Gift-17-6',1)}catch{return resolve()}
    q.onupgradeneeded=()=>q.result.createObjectStore('media');
    q.onblocked=q.onerror=()=>resolve();
    q.onsuccess=()=>{
      db=q.result;
      const tx=db.transaction('media','readonly'),store=tx.objectStore('media');
      const photos=store.get('photos'),audioFile=store.get('audio');
      tx.oncomplete=()=>{if(audioFile.result)useAudio(audioFile.result);resolve(photos.result)};
      tx.onabort=tx.onerror=()=>resolve();
    };
  });
}
async function showImage(blob){
  const url=URL.createObjectURL(blob);
  try{
    const img=new Image();
    await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail;img.src=url});
    const k=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));
    const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    addPhoto(c);
    return await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.9));
  }finally{URL.revokeObjectURL(url)}
}
async function append(files,save){
  busy=true;
  try{
    for(const file of files){
      if(selected.length>=24){toast('最多可以挂 24 张照片');break}
      try{const data=await showImage(file);if(data)selected.push(data)}catch{toast('有照片无法读取，请试试 JPG 或 PNG')}
    }
    if(save)storeMedia('photos',selected);
    $('view').textContent=selected.length?'查看 ('+selected.length+')':'查看照片';
  }finally{busy=false}
}
function photo(){
  if(!viewPhotos())toast('在右上角的设置里添加照片，就能挂在树上了');
}
const ready=mediaReady().then(list=>list?.length?append(list,false):undefined);
$('photos').onchange=async e=>{
  const files=[...e.target.files];e.target.value='';if(!files.length)return;
  close($('options'));await ready;if(!busy)await append(files,true);setMode('TREE');
};
$('view').onclick=()=>{close($('options'));photo()};
$('clear').onclick=async()=>{
  await ready;
  if(!busy&&selected.length&&confirm('清空这棵树上保存的所有照片？')){
    selected=[];storeMedia('photos',selected);clearPhotos();$('view').textContent='查看照片';
  }
};
$('audio').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;e.target.value='';
  close($('options'));await ready;useAudio(f);storeMedia('audio',f);play(true);
};
$('defaultAudio').onclick=async()=>{await ready;useAudio(null);storeMedia('audio',null);close($('options'));play(true)};

let cameraRun=0,stream,recognizer,modelPromise;
const cam=$('cam'),button=$('gesture');
function stopCamera(){
  cameraRun++;stream?.getTracks().forEach(t=>t.stop());stream=null;cam.srcObject=null;
  button.setAttribute('aria-pressed','false');button.querySelector('span').textContent='手势';
  $('preview').hidden=true;
}
async function handModel(){
  const root=site+'hands/';
  const {FilesetResolver,HandLandmarker}=await import(root+'vision_bundle.mjs');
  const wasm=await FilesetResolver.forVisionTasks(root.slice(0,-1));
  return HandLandmarker.createFromOptions(wasm,{
    baseOptions:{modelAssetPath:root+'hand_landmarker.task',delegate:'CPU'},
    runningMode:'VIDEO',numHands:1
  });
}
async function startCamera(){
  if(!navigator.mediaDevices?.getUserMedia)return toast('请使用浏览器打开 HTTPS 网页以启用摄像头');
  const ticket=++cameraRun;
  button.setAttribute('aria-pressed','true');button.querySelector('span').textContent='关闭';
  $('preview').hidden=false;$('status').textContent='等待摄像头授权';
  try{
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
    if(ticket!==cameraRun){s.getTracks().forEach(t=>t.stop());return}
    stream=s;cam.srcObject=s;s.getVideoTracks()[0].onended=()=>{if(ticket===cameraRun)stopCamera()};
    await cam.play();if(ticket!==cameraRun)return;
    $('status').textContent='加载手势模型…';
    modelPromise??=handModel().catch(e=>{modelPromise=null;throw e});
    let timer;
    try{
      recognizer=await Promise.race([modelPromise,new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error('timeout')),45000)})]);
    }finally{clearTimeout(timer)}
    let last=0,pose='',frame=-1;
    function predict(now){
      if(ticket!==cameraRun)return;
      if(now-last>75&&cam.readyState>=2&&cam.currentTime!==frame){
        frame=cam.currentTime;last=now;
        try{
          const lm=recognizer.detectForVideo(cam,now).landmarks[0];
          if(!lm){$('status').textContent='请举起一只手';pose=''}
          else{
            const distance=(a,b)=>Math.hypot(lm[a].x-lm[b].x,lm[a].y-lm[b].y);
            const palm=Math.max(.01,distance(0,9));
            const next=distance(4,8)/palm<.29?'捏合':distance(12,0)/palm>1.6?'张开':distance(12,0)/palm<1.13?'握拳':'';
            if(next!==pose){
              if(next==='捏合')photo();
              if(next==='张开')setMode('SCATTER');
              if(next==='握拳')setMode('TREE');
              pose=next;
            }
            if(next==='张开')turn((.5-lm[9].x)*.11,0);
            $('status').textContent=pose||'已识别手掌';
          }
        }catch{stopCamera();toast('手势识别中断，可继续点按操作');return}
      }
      requestAnimationFrame(predict);
    }
    requestAnimationFrame(predict);
  }catch(e){
    if(ticket!==cameraRun)return;
    const message=stream?'手势模型未能加载，请检查网络。仍可拖动和点按':'摄像头未开启，仍可拖动和点按';
    stopCamera();toast(message);
  }
}
button.onclick=()=>$('preview').hidden?startCamera():stopCamera();
addEventListener('pagehide',stopCamera);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCamera()});
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.target.matches('input,textarea,select'))return;
  if(e.code==='Space'&&e.target.matches('button'))return;
  switch(e.code){
    case 'KeyZ':setMode('SCATTER');break;
    case 'Space':e.preventDefault();setMode('TREE');break;
    case 'KeyX':photo();break;
    case 'KeyH':clean($('restore').hidden);break;
    case 'ArrowLeft':turn(-.12,0);break;
    case 'ArrowRight':turn(.12,0);break;
    case 'ArrowUp':turn(0,-.12);break;
    case 'ArrowDown':turn(0,.12);break;
  }
});
startTree();
