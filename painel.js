
(() => {
  "use strict";

  const ID = "__painel_universal__";
  const old = document.getElementById(ID);

  if (old) {
    old.remove();
    return;
  }

  const host = document.createElement("div");
  host.id = ID;
  host.style.cssText =
    "position:fixed;inset:0;z-index:2147483647;pointer-events:none";

  document.documentElement.appendChild(host);

  const shadow = host.attachShadow({mode:"open"});

  shadow.innerHTML = `
    <style>
      * {box-sizing:border-box}
      #panel {
        position:fixed;top:14px;right:12px;width:270px;
        background:#17191f;color:white;
        border:1px solid #454954;border-radius:14px;
        box-shadow:0 8px 30px #0008;
        font:14px Arial,sans-serif;
        pointer-events:auto;overflow:hidden;
      }
      #head {
        padding:12px;background:#252934;
        display:flex;justify-content:space-between;
        align-items:center;font-weight:bold;
        cursor:move;touch-action:none;
      }
      button {
        background:#343a48;color:white;
        border:1px solid #555e70;
        border-radius:8px;padding:9px;
        cursor:pointer;
      }
      #body {padding:12px;display:grid;gap:12px}
      label {display:block;margin-bottom:5px;font-size:12px}
      input {max-width:100%}
      input[type=range],input[type=file] {width:100%}
      #moves {
        display:grid;grid-template-columns:repeat(3,1fr);
        gap:5px;
      }
      #moves button {padding:8px}
      .blank {visibility:hidden}
      .row {display:flex;gap:7px}
      .row button {flex:1}
      #overlay {
        position:fixed;left:50%;top:50%;
        transform:translate(-50%,-50%);
        width:220px;height:auto;
        max-width:none;max-height:none;
        object-fit:contain;opacity:.75;
        pointer-events:none;display:none;
      }
      #mini {
        display:none;position:fixed;
        top:14px;right:12px;pointer-events:auto;
      }
      #note {font-size:11px;color:#b8c0cf}
    </style>

    <img id="overlay" alt="Imagem de referência">

    <section id="panel">
      <header id="head">
        PAINEL UNIVERSAL
        <button id="close">×</button>
      </header>

      <div id="body">
        <div>
          <label>Carregar imagem</label>
          <input id="file" type="file" accept="image/*">
        </div>

        <div>
          <label>Movimentar imagem</label>
          <div id="moves">
            <span class="blank"></span>
            <button data-move="up">↑</button>
            <span class="blank"></span>
            <button data-move="left">←</button>
            <button data-move="center">●</button>
            <button data-move="right">→</button>
            <span class="blank"></span>
            <button data-move="down">↓</button>
            <span class="blank"></span>
          </div>
        </div>

        <div>
          <label>Zoom</label>
          <input id="zoom" type="range"
            min="30" max="250" value="100">
        </div>

        <div>
          <label>Transparência</label>
          <input id="opacity" type="range"
            min="10" max="100" value="75">
        </div>

        <div class="row">
          <button id="reset">Redefinir</button>
          <button id="hide">Ocultar imagem</button>
        </div>

        <div id="note">
          Sobreposição visual local. Não altera os dados do site.
        </div>
      </div>
    </section>

    <div id="mini">
      <button id="open">Abrir painel</button>
    </div>
  `;

  const $ = id => shadow.getElementById(id);
  const panel = $("panel");
  const overlay = $("overlay");

  let x = 0, y = 0, scale = 1, objectUrl = null;

  function render() {
    overlay.style.left = `calc(50% + ${x}px)`;
    overlay.style.top = `calc(50% + ${y}px)`;
    overlay.style.width = `${220 * scale}px`;
  }

  $("file").onchange = event => {
    const file = event.target.files[0];
    if (!file || !file.type.startsWith("image/")) return;

    if (objectUrl) URL.revokeObjectURL(objectUrl);

    objectUrl = URL.createObjectURL(file);
    overlay.src = objectUrl;
    overlay.style.display = "block";
    render();
  };

  shadow.querySelectorAll("[data-move]").forEach(btn => {
    btn.onclick = () => {
      const step = 10;
      switch (btn.dataset.move) {
        case "up": y -= step; break;
        case "down": y += step; break;
        case "left": x -= step; break;
        case "right": x += step; break;
        case "center": x = 0; y = 0; break;
      }
      render();
    };
  });

  $("zoom").oninput = e => {
    scale = Number(e.target.value) / 100;
    render();
  };

  $("opacity").oninput = e => {
    overlay.style.opacity = Number(e.target.value) / 100;
  };

  $("reset").onclick = () => {
    x = 0;
    y = 0;
    scale = 1;
    $("zoom").value = 100;
    $("opacity").value = 75;
    overlay.style.opacity = ".75";
    render();
  };

  $("hide").onclick = () => {
    overlay.style.display = "none";
  };

  $("close").onclick = () => {
    panel.style.display = "none";
    $("mini").style.display = "block";
  };

  $("open").onclick = () => {
    panel.style.display = "block";
    $("mini").style.display = "none";
  };

  let dragging = false;
  let startX, startY, startLeft, startTop;

  $("head").addEventListener("pointerdown", e => {
    if (e.target.closest("button")) return;

    dragging = true;
    const rect = panel.getBoundingClientRect();

    startX = e.clientX;
    startY = e.clientY;
    startLeft = rect.left;
    startTop = rect.top;

    $("head").setPointerCapture(e.pointerId);
  });

  $("head").addEventListener("pointermove", e => {
    if (!dragging) return;

    panel.style.left =
      Math.max(0, startLeft + e.clientX - startX) + "px";

    panel.style.top =
      Math.max(0, startTop + e.clientY - startY) + "px";

    panel.style.right = "auto";
  });

  $("head").addEventListener("pointerup", () => {
    dragging = false;
  });

  $("head").addEventListener("pointercancel", () => {
    dragging = false;
  });

  render();
})();
 
