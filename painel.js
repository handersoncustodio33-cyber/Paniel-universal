(function(){'use strict';
const ID='__painel_universal__';
let old=document.getElementById(ID);
if(old){old.remove();return}

// ==========================================
// 🎬 SISTEMA DE STREAM DE VÍDEO
// ==========================================
let canvas=null,ctx=null,stream=null;
let targetVideo=null;
let sourceImage=null;
let animationId=null;

// Cria o canvas invisível que vai gerar o vídeo
function initCanvas(){
  if(canvas)return;
  canvas=document.createElement('canvas');
  canvas.width=640;
  canvas.height=480;
  canvas.style.position='fixed';
  canvas.style.left='-9999px';
  canvas.style.top='-9999px';
  document.body.appendChild(canvas);
  ctx=canvas.getContext('2d');
}

// Começa a transmitir o desenho do canvas como vídeo
function startStream(){
  try{
    initCanvas();
    if(stream)stopStream();
    stream=canvas.captureStream(30); // 30fps
    
    // Encontra o elemento de vídeo da página e substitui a fonte
    findAndReplaceVideo();
    
    atualizarStatus('✅ Stream ativo! O site vê como câmera');
    return true;
  }catch(e){
    atualizarStatus('❌ Erro ao criar stream: '+e.message);
    return false;
  }
}

// Para a transmissão
function stopStream(){
  if(animationId)cancelAnimationFrame(animationId);
  animationId=null;
  stream=null;
  targetVideo=null;
}

// Desenha a imagem no canvas a cada quadro
function drawLoop(){
  if(!ctx||!sourceImage){
    animationId=requestAnimationFrame(drawLoop);
    return;
  }
  
  // Limpa o canvas
  ctx.clearRect(0,0,canvas.width,canvas.height);
  
  // Desenha a imagem com posição, zoom e transparência
  ctx.globalAlpha=opacityLevel/100;
  
  const imgRatio=sourceImage.naturalWidth/sourceImage.naturalHeight;
  let drawW=canvas.width;
  let drawH=canvas.height;
  if(imgRatio>canvas.width/canvas.height){
    drawH=canvas.width/imgRatio;
  }else{
    drawW=canvas.height*imgRatio;
  }
  
  const sc=zoomLevel/100;
  const w=drawW*sc,h=drawH*sc;
  const x=(canvas.width-w)/2+offsetX;
  const y=(canvas.height-h)/2+offsetY;
  
  ctx.drawImage(sourceImage,x,y,w,h);
  ctx.globalAlpha=1;
  
  animationId=requestAnimationFrame(drawLoop);
}

// Encontra o vídeo da página e conecta
function findAndReplaceVideo(){
  const videos=document.querySelectorAll('video');
  for(let v of videos){
    if(!v.srcObject){
      targetVideo=v;
      v.srcObject=stream;
      v.muted=true;
      v.play().catch(e=>console.log('Auto-play bloqueado:',e));
      return true;
    }
  }
  return false;
}

// ==========================================
// 🔍 DETECÇÃO E INTERFACE
// ==========================================

function detectTarget(){
  const selectors=['video','video[playsinline]','video[autoplay]','canvas','img[src*="blob:"]','img[role="img"]'];
  for(let s of selectors){
    const el=document.querySelector(s);
    if(el)return{el:el,tipo:el.tagName,seletor:s};
  }
  return{el:document.body,tipo:'Nenhum encontrado',seletor:'body'};
}

function getBounds(target){
  if(!target||!target.el)return{w:window.innerWidth,h:window.innerHeight};
  const rect=target.el.getBoundingClientRect();
  return{w:rect.width||window.innerWidth,h:rect.height||window.innerHeight};
}

// 📱 STATUS
let statusDiv=document.createElement('div');
statusDiv.style.cssText='position:fixed;top:5px;left:5px;background:rgba(0,0,0,0.8);color:#4CAF50;padding:6px 10px;border-radius:6px;font-size:10px;z-index:2147483650;max-width:90vw';
document.body.appendChild(statusDiv);
function atualizarStatus(texto){statusDiv.textContent='📱 '+texto;}

// 🎛️ PAINEL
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
  F.style.width=isMinimized?'60px':'170px';
};

// VARIÁVEIS GLOBAIS
let offsetX=0,offsetY=0,zoomLevel=100,opacityLevel=75;
let objectUrl=null;
let alvo=null;

// 🔄 ATUALIZA DETECÇÃO
function refresh(){
  alvo=detectTarget();
  atualizarStatus(`Encontrado: ${alvo.tipo} | Zoom:${zoomLevel}%`);
}

// 📥 CARREGAR IMAGEM DA INTERNET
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
urlBtn.innerText='📷 Usar Imagem';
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
  let img=new Image();
  img.crossOrigin='anonymous';
  img.onload=()=>{
    sourceImage=img;
    if(!animationId)drawLoop();
    startStream();
  };
  img.onerror=()=>atualizarStatus('❌ Link inválido!');
  img.src=url;
};
urlDiv.appendChild(urlInput);
urlDiv.appendChild(urlBtn);
content.appendChild(urlDiv);

// 📥 CARREGAR DA GALERIA
let btnPhoto=document.createElement('button');
btnPhoto.innerText='🖼️ Escolher da Galeria';
btnPhoto.style.width='100%';
btnPhoto.style.marginTop='8px';
btnPhoto.style.padding='9px';
btnPhoto.style.borderRadius='6px';
btnPhoto.style.border='none';
btnPhoto.style.background='#4CAF50';
btnPhoto.style.color='white';
btnPhoto.style.fontSize='12px';
btnPhoto.style.cursor='pointer';
btnPhoto.onclick=()=>{
  let i=document.createElement('input');
  i.type='file';i.accept='image/*';
  i.onchange=e=>{
    let f=e.target.files[0];
    if(!f||!f.type.startsWith('image/'))return;
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    objectUrl=URL.createObjectURL(f);
    let img=new Image();
    img.onload=()=>{
      sourceImage=img;
      if(!animationId)drawLoop();
      startStream();
    };
    img.src=objectUrl;
  };
  i.click();
};
content.appendChild(btnPhoto);

// 🔍 BOTÃO ATUALIZAR DETECÇÃO
let detectBtn=document.createElement('button');
detectBtn.innerText='🔍 Atualizar';
detectBtn.style.width='100%';
detectBtn.style.marginTop='8px';
detectBtn.style.padding='8px';
detectBtn.style.borderRadius='6px';
detectBtn.style.border='none';
detectBtn.style.background='#FF9800';
detectBtn.style.color='white';
detectBtn.style.fontSize='11px';
detectBtn.style.cursor='pointer';
detectBtn.onclick=()=>{refresh();findAndReplaceVideo();};
content.appendChild(detectBtn);

// ⬆️⬇️⬅️➡️ SETAS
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
arrowGrid.appendChild(createArrow('▲',()=>{offsetY-=8;refresh();}));
arrowGrid.appendChild(document.createElement('div'));
arrowGrid.appendChild(createArrow('◀️',()=>{offsetX-=8;refresh();}));
arrowGrid.appendChild(createArrow('●',()=>{offsetX=0;offsetY=0;refresh();}));
arrowGrid.appendChild(createArrow('▶️',()=>{offsetX+=8;refresh();}));
arrowGrid.appendChild(createArrow('▼',()=>{offsetY+=8;refresh();}));

// 🎚️ SLIDERS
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
content.appendChild(createSlider('Zoom',50,200,5,100,v=>{zoomLevel=v;refresh();}));
content.appendChild(createSlider('Transparência',10,100,5,75,v=>{opacityLevel=v;refresh();}));

// 🔄 REDEFINIR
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
  offsetX=0;offsetY=0;zoomLevel=100;opacityLevel=75;
  sourceImage=null;
  stopStream();
  atualizarStatus('↺ Pronto para nova imagem');
};
content.appendChild(resetBtn);

// 🚀 INICIALIZA
refresh();
atualizarStatus('✅ Pronto! Escolha uma imagem');
})();
  
