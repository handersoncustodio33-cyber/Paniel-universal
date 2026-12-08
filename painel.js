(function(){'use strict';
const ID='__painel_universal__';
let old=document.getElementById(ID);
if(old){old.remove();return}

// 🔍 DETECÇÃO — mostra resultado DIRETO na tela, não só no console
function detectTarget(){
  const selectors = [
    'video', 'video[playsinline]', 'video[autoplay]',
    'canvas', 'img[src*="blob:"]', 'img[role="img"]'
  ];
  for(let s of selectors){
    const el = document.querySelector(s);
    if(el) return {el, tipo:el.tagName, seletor:s};
  }
  return {el:document.body, tipo:'Nenhum encontrado', seletor:'body'};
}

// 📐 PEGA DIMENSÕES
function getBounds(target){
  if(!target||!target.el) return {w:window.innerWidth,h:window.innerHeight};
  const rect = target.el.getBoundingClientRect();
  return {
    w: rect.width||window.innerWidth,
    h: rect.height||window.innerHeight,
    proporcao: (rect.width||1)/(rect.height||1)
  };
}

// 📱 MOSTRA STATUS NA TELA (funciona no celular!)
let statusDiv=document.createElement('div');
statusDiv.style.cssText='position:fixed;top:5px;left:5px;background:rgba(0,0,0,0.8);color:#4CAF50;padding:6px 10px;border-radius:6px;font-size:10px;z-index:2147483650;max-width:400px';
document.body.appendChild(statusDiv);
function atualizarStatus(texto){statusDiv.textContent='📱 '+texto;}

// 🎛️ PAINEL — maior e mais tocável no celular
let F=document.createElement('div');
F.id=ID;
F.style.cssText='position:fixed;top:50px;right:10px;width:170px;padding:10px;background:rgba(0,0,0,0.88);border-radius:14px;color:white;z-index:2147483647;font-size:13px;font-family:sans-serif;box-shadow:0 4px 20px rgba(0,0,0,0.6);pointer-events:auto';
document.body.appendChild(F);

let isMinimized=false;
let minBtn=document.createElement('div');
minBtn.innerText='Painel [−]';
minBtn.style.cssText='text-align:center;font-weight:bold;padding:6px;cursor:pointer;background:#2d303a;border-radius:10px 10px 0 0;margin:-10px -10px 8px -10px';
F.appendChild(minBtn);

let content=document.createElement('div');
F.appendChild(content);

minBtn.onclick=()=>{
  isMinimized=!isMinimized;
  content.style.display=isMinimized?'none':'block';
  minBtn.innerText=isMinimized?'[+]':'Painel [−]';
  F.style.width=isMinimized?'60px':'170px'
};

// IMAGEM SOBREPOSTA
let overlay=document.createElement('img');
overlay.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);max-width:95vw;max-height:80vh;height:auto;width:auto;pointer-events:none;display:none;z-index:2147483646';
document.body.appendChild(overlay);

let offsetX=0,offsetY=0,zoomLevel=1,opacityLevel=75,noiseIntensity=0;
let objectUrl=null;
let alvo=null,limites=null;

function refresh(){
  alvo=detectTarget();
  limites=getBounds(alvo);
  atualizarStatus(`Encontrado: ${alvo.tipo} | ${Math.round(limites.w)}×${Math.round(limites.h)}`);
}

function updateTransform(){
  overlay.style.left=`calc(50% + ${offsetX}px)`;
  overlay.style.top=`calc(50% + ${offsetY}px)`;
  overlay.style.opacity=opacityLevel/100;
  overlay.style.transform=`translate(-50%, -50%) scale(${zoomLevel})`;
}

// CARREGAR POR URL
let urlDiv=document.createElement('div');
urlDiv.style.marginTop='6px';
let urlInput=document.createElement('input');
urlInput.type='text';
urlInput.placeholder='Cole URL da imagem...';
urlInput.style.width='100%';
urlInput.style.padding='8px';
urlInput.style.borderRadius='6px';
urlInput.style.border='none';
urlInput.style.fontSize='11px';
let urlBtn=document.createElement('button');
urlBtn.innerText='Carregar da Internet';
urlBtn.style.width='100%';
urlBtn.style.marginTop='5px';
urlBtn.style.padding='8px';
urlBtn.style.borderRadius='6px';
urlBtn.style.border='none';
urlBtn.style.background='#2196F3';
urlBtn.style.color='white';
urlBtn.style.fontSize='12px';
urlBtn.style.cursor='pointer';
urlBtn.onclick=()=>{
  let url=urlInput.value.trim();
  if(!url){atualizarStatus('⚠️ Digite um link!');return;}
  let testImg=new Image();
  testImg.crossOrigin='anonymous';
  testImg.onload=()=>{
    overlay.src=url;
    overlay.style.display='block';
    refresh();
    updateTransform();
    atualizarStatus('✅ Imagem carregada!');
  };
  testImg.onerror=()=>atualizarStatus('❌ Link inválido!');
  testImg.src=url;
};
urlDiv.appendChild(urlInput);
urlDiv.appendChild(urlBtn);
content.appendChild(urlDiv);

// CARREGAR DO CELULAR
let btnPhoto=document.createElement('button');
btnPhoto.innerText='📷 Da Galeria';
btnPhoto.style.width='100%';
btnPhoto.style.marginTop='8px';
btnPhoto.style.padding='9px';
btnPhoto.style.borderRadius='6px';
btnPhoto.style.border='none';
btnPhoto.style.background='#4CAF50';
btnPhoto.style.color='white';
btnPhoto.style.fontSize='12px';
btnPhoto.style.cursor='pointer';
content.appendChild(btnPhoto);

// BOTÃO REDIRECTECAR — ATUALIZA DETECÇÃO
let detectBtn=document.createElement('button');
detectBtn.innerText='🔍 Atualizar Detecção';
detectBtn.style.width='100%';
detectBtn.style.marginTop='8px';
detectBtn.style.padding='8px';
detectBtn.style.borderRadius='6px';
detectBtn.style.border='none';
detectBtn.style.background='#FF9800';
detectBtn.style.color='white';
detectBtn.style.fontSize='11px';
detectBtn.style.cursor='pointer';
detectBtn.onclick=()=>{refresh();atualizarStatus('🔍 Detecção atualizada!');};
content.appendChild(detectBtn);

// SETAS MAIORES PARA TOQUE NO CELULAR
let arrowGrid=document.createElement('div');
arrowGrid.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px';
content.appendChild(arrowGrid);

function createArrow(txt,cb){
  let b=document.createElement('button');
  b.innerText=txt;
  b.style.cssText='padding:10px 0;background:#444;color:white;border:1px solid #666;border-radius:6px;cursor:pointer;font-size:16px';
  b.onclick=cb;
  return b;
}
arrowGrid.appendChild(document.createElement('div'));
arrowGrid.appendChild(createArrow('▲',()=>{offsetY-=15;updateTransform()}));
arrowGrid.appendChild(document.createElement('div'));
arrowGrid.appendChild(createArrow('◀️',()=>{offsetX-=15;updateTransform()}));
arrowGrid.appendChild(createArrow('●',()=>{offsetX=0;offsetY=0;updateTransform()}));
arrowGrid.appendChild(createArrow('▶️',()=>{offsetX+=15;updateTransform()}));
arrowGrid.appendChild(document.createElement('div'));
arrowGrid.appendChild(createArrow('▼',()=>{offsetY+=15;updateTransform()}));

// SLIDERS
function createSlider(label,min,max,step,val,cb){
  let div=document.createElement('div');
  div.style.marginTop='8px';
  let l=document.createElement('label');
  l.innerText=label+': '+val;
  l.style.display='block';
  l.style.fontSize='11px';
  let s=document.createElement('input');
  s.type='range';
  s.min=min;s.max=max;s.step=step;s.value=val;
  s.style.width='100%';
  s.style.height='30px';
  s.oninput=()=>{
    l.innerText=label+': '+s.value;
    cb(parseFloat(s.value));
  };
  div.appendChild(l);div.appendChild(s);
  return div;
}
content.appendChild(createSlider('Zoom',50,200,5,100,v=>{zoomLevel=v/100;updateTransform()}));
content.appendChild(createSlider('Transparência',10,100,5,75,v=>{opacityLevel=v;updateTransform()}));

let resetBtn=document.createElement('button');
resetBtn.innerText='Redefinir';
resetBtn.style.width='100%';
resetBtn.style.marginTop='8px';
resetBtn.style.padding='8px';
resetBtn.style.borderRadius='6px';
resetBtn.style.border='none';
resetBtn.style.background='#343a48';
resetBtn.style.color='white';
resetBtn.style.fontSize='11px';
resetBtn.style.cursor='pointer';
resetBtn.onclick=()=>{
  offsetX=0;offsetY=0;zoomLevel=1;opacityLevel=75;
  updateTransform();
  atualizarStatus('↺ Redefinido!');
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
    refresh();
    updateTransform();
    atualizarStatus('✅ Foto carregada!');
  };
  i.click();
};

// INICIALIZA
refresh();
atualizarStatus('✅ Painel pronto! Toque 🔍 para detectar');
})();
  
