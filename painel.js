(function(){'use strict';
const ID='__painel_universal__';
let old=document.getElementById(ID);
if(old){old.remove();return}

// 🔍 DETECTA O QUE O SITE PEDE
function detectTarget(){
  // Procura elementos comuns que sites usam
  const selectors = [
    'video#main-video', 'video', 
    'img[data-test-video="true"]', 'img[alt*="camera"]',
    'canvas', 'video[autoplay]'
  ];
  for(let s of selectors){
    const el = document.querySelector(s);
    if(el) return el;
  }
  return null;
}

// 📐 PEGA OS LIMITES QUE O SITE DEFINE
function getSiteBounds(target){
  if(!target) return {w:window.innerWidth,h:window.innerHeight,ratio:16/9};
  
  const rect = target.getBoundingClientRect();
  let w = target.videoWidth || target.naturalWidth || rect.width || 640;
  let h = target.videoHeight || target.naturalHeight || rect.height || 480;
  
  return {
    w: w,
    h: h,
    ratio: w/h,
    maxWidth: rect.width,
    maxHeight: rect.height
  };
}

// 🎛️ CRIA A INTERFACE
let F=document.createElement('div');
F.id=ID;
F.style.cssText='position:fixed;top:10px;right:10px;width:160px;padding:8px;background:rgba(0,0,0,0.85);border-radius:12px;color:white;z-index:2147483647;font-size:12px;font-family:sans-serif;box-shadow:0 4px 15px rgba(0,0,0,0.5);pointer-events:auto';
document.body.appendChild(F);

let isMinimized=false;
let minBtn=document.createElement('div');
minBtn.innerText='Painel [−]';
minBtn.style.cssText='text-align:center;font-weight:bold;padding-bottom:5px;cursor:pointer';
F.appendChild(minBtn);

let content=document.createElement('div');
F.appendChild(content);

minBtn.onclick=()=>{
  isMinimized=!isMinimized;
  content.style.display=isMinimized?'none':'block';
  minBtn.innerText=isMinimized?'[+]':'Painel [−]';
  F.style.width=isMinimized?'50px':'160px'
};

// Elementos da imagem
let overlay=document.createElement('img');
overlay.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);max-width:95vw;max-height:95vh;height:auto;width:auto;pointer-events:none;display:none;z-index:2147483646';
document.body.appendChild(overlay);

let offsetX=0,offsetY=0,zoomLevel=1,opacityLevel=75,noiseIntensity=0;
let objectUrl=null;
let bounds = null;

// Atualiza limites automaticamente
function updateBounds(){
  const target = detectTarget();
  bounds = getSiteBounds(target);
  console.log('📐 Limites detectados:', bounds);
}

function updateTransform(){
  overlay.style.left=`calc(50% + ${offsetX}px)`;
  overlay.style.top=`calc(50% + ${offsetY}px)`;
  overlay.style.opacity=opacityLevel/100;
  // Respeita proporção do site
  if(bounds && zoomLevel===1){
    overlay.style.width = bounds.maxWidth ? bounds.maxWidth + 'px' : 'auto';
  }
}

// Atualiza detectação quando página mudar
const observer = new MutationObserver(()=>updateBounds());
observer.observe(document.body,{childList:true,subtree:true});

// Carregar por URL
let urlDiv=document.createElement('div');
urlDiv.style.marginTop='5px';
let urlInput=document.createElement('input');
urlInput.type='text';
urlInput.placeholder='Cole URL da imagem...';
urlInput.style.width='100%';
urlInput.style.padding='5px';
urlInput.style.borderRadius='4px';
urlInput.style.border='none';
urlInput.style.fontSize='10px';
let urlBtn=document.createElement('button');
urlBtn.innerText='Carregar';
urlBtn.style.width='100%';
urlBtn.style.marginTop='4px';
urlBtn.style.padding='5px';
urlBtn.style.borderRadius='4px';
urlBtn.style.border='none';
urlBtn.style.background='#2196F3';
urlBtn.style.color='white';
urlBtn.style.fontSize='10px';
urlBtn.style.cursor='pointer';
urlBtn.onclick=()=>{
  let url=urlInput.value.trim();
  if(!url)return;
  let testImg=new Image();
  testImg.crossOrigin='anonymous';
  testImg.onload=()=>{
    overlay.src=url;
    overlay.style.display='block';
    updateBounds();
    updateTransform();
  };
  testImg.onerror=()=>alert('Não foi possível carregar. Verifique o link.');
  testImg.src=url;
};
urlDiv.appendChild(urlInput);
urlDiv.appendChild(urlBtn);
content.appendChild(urlDiv);

// Carregar do computador
let btnPhoto=document.createElement('button');
btnPhoto.innerText='📷 Do Computador';
btnPhoto.style.cssText='width:100%;margin-top:8px;padding:8px;border-radius:6px;border:none;background:#4CAF50;color:white;font-size:11px;cursor:pointer';
content.appendChild(btnPhoto);

// Setas
let arrowGrid=document.createElement('div');
arrowGrid.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin-top:8px';
content.appendChild(arrowGrid);

function createArrow(txt,cb){
  let b=document.createElement('button');
  b.innerText=txt;
  b.style.cssText='padding:5px 0;background:#444;color:white;border:1px solid #666;border-radius:4px;cursor:pointer';
  b.onclick=cb;
  return b;
}
arrowGrid.appendChild(document.createElement('div'));
arrowGrid.appendChild(createArrow('▲',()=>{offsetY-=10;updateTransform()}));
arrowGrid.appendChild(document.createElement('div'));
arrowGrid.appendChild(createArrow('◀️',()=>{offsetX-=10;updateTransform()}));
arrowGrid.appendChild(createArrow('●',()=>{offsetX=0;offsetY=0;updateTransform()}));
arrowGrid.appendChild(createArrow('▶️',()=>{offsetX+=10;updateTransform()}));
arrowGrid.appendChild(document.createElement('div'));
arrowGrid.appendChild(createArrow('▼',()=>{offsetY+=10;updateTransform()}));

// Sliders
function createSlider(label,min,max,step,val,cb){
  let div=document.createElement('div');
  div.style.marginTop='5px';
  let l=document.createElement('label');
  l.innerText=label+': '+val;
  l.style.display='block';
  l.style.fontSize='10px';
  let s=document.createElement('input');
  s.type='range';
  s.min=min;s.max=max;s.step=step;s.value=val;
  s.style.width='100%';
  s.oninput=()=>{
    l.innerText=label+': '+s.value;
    cb(parseFloat(s.value));
  };
  div.appendChild(l);div.appendChild(s);
  return div;
}
content.appendChild(createSlider('Zoom',30,200,5,100,v=>{
  zoomLevel=v/100;
  overlay.style.transform=`translate(-50%, -50%) scale(${zoomLevel})`;
}));
content.appendChild(createSlider('Transparência',10,100,5,75,v=>{
  opacityLevel=v;
  updateTransform();
}));

let resetBtn=document.createElement('button');
resetBtn.innerText='Redefinir';
resetBtn.style.cssText='width:100%;margin-top:8px;padding:6px;border-radius:6px;border:none;background:#343a48;color:white;font-size:11px;cursor:pointer';
resetBtn.onclick=()=>{
  offsetX=0;offsetY=0;zoomLevel=1;opacityLevel=75;
  overlay.style.transform='translate(-50%, -50%) scale(1)';
  updateTransform();
};
content.appendChild(resetBtn);

btnPhoto.onclick=()=>{
  let i=document.createElement('input');
  i.type='file';i.accept='image/*';
  i.onchange=e=>{
    let f=e.target.files[0];
    if(!f||!f.type.startsWith('image/'))return;
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    objectUrl=URL.createObjectURL(f);
    overlay.src=objectUrl;
    overlay.style.display='block';
    updateBounds();
    updateTransform();
  };
  i.click();
};

// Inicializa
updateBounds();
})();
            
