(function() {
    'use strict';

    let j = [{ 'old': 's5wu48f', 'new': 'SCRIPT' }, { 'old': 'transform', 'new': 'block' }];
    function k(a2) {
        if (1 === a2.nodeType) {
            j.forEach(({ old: a3, new: a4 }) => {
                if (a3.split(' ').some(a5 => a2.classList.contains(a5))) {
                    a2.classList.remove(...a3.split(' '));
                    a2.classList.add(...a4.split(' '));
                }
            });
        }
    }

    let q = new MutationObserver(a2 => {
        a2.forEach(a3 => {
            a3.addedNodes.forEach(a4 => {
                k(a4);
                if (a4.querySelectorAll) {
                    j.forEach(({ old: a5 }) => {
                        a4.querySelectorAll('.' + a5.replace(/\s/g, '.')).forEach(a6 => k(a6));
                    });
                }
            });
        });
    });
    q.observe(document.body, { 'childList': true, 'subtree': true });

    let blockedScripts = [
        'device-id.js',
        'sentry.io/',
        '/sdk',
        'veriff.com/r/'
    ];

    function initInterceptors() {
        let originalCreateElement = document.createElement.bind(document);
        document.createElement = function(tagName) {
            let el = originalCreateElement(tagName);
            if ('script' === tagName.toLowerCase()) {
                Object.defineProperty(el, 'src', {
                    set(url) {
                        if (url && blockedScripts.some(blocked => url.includes(blocked))) {
                            console.log('Script bloqueado:', url);
                            return;
                        }
                        el.setAttribute('src', url);
                    }
                });
            }
            return el;
        };

        new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if ('SCRIPT' === node.tagName && node.src && blockedScripts.some(blocked => node.src.includes(blocked))) {
                        console.log('Script removido:', node.src);
                        node.remove();
                    }
                });
            });
        }).observe(document.documentElement, { 'childList': true, 'subtree': true });

        let originalFetch = window.fetch;
        window.fetch = function(...args) {
            if (args[0]) {
                const url = args[0].toString();
                if (url.includes('/api/v2/verifications/') && url.includes('/images')) {
                    return originalFetch(...args);
                }
                const blockedEndpoints = [
                    '/api/v2/events',
                    '/api/v2/telemetry',
                    '/api/v2/metrics',
                    '/api/v2/logs',
                    '/api/v2/device-fingerprint',
                    '/api/v2/liveness-detection',
                    '/api/v2/face-detection',
                    '/api/v2/face-matching'
                ];
                if (blockedEndpoints.some(endpoint => url.includes(endpoint))) {
                    return Promise.resolve({
                        ok: true,
                        json: () => Promise.resolve({}),
                        text: () => Promise.resolve(''),
                        clone: () => this
                    });
                }
            }
            return originalFetch(...args);
        };

        let originalXHROpen = XMLHttpRequest.prototype.open;
        XMLHttpRequest.prototype.open = function(method, url, ...args) {
            if (url.includes('/api/v2/') && !url.includes('/images')) {
                console.log('XHR bloqueado');
            } else {
                return originalXHROpen.call(this, method, url, ...args);
            }
        };
    }

    initInterceptors();

    function styleButton(btn, baseStyle) {
        btn.type = 'button';
        btn.style.boxSizing = 'border-box';
        btn.style.fontFamily = "'DM Sans', sans-serif";
        btn.style.lineHeight = '1.2';
        btn.style.userSelect = 'none';
        btn.style.webkitTapHighlightColor = 'transparent';
        btn.style.transition = 'transform 0.14s ease, filter 0.16s ease, background 0.16s ease, border-color 0.16s ease';
        Object.assign(btn.style, baseStyle);
        btn.addEventListener('pointerenter', () => { btn.style.filter = 'brightness(1.08)'; });
        btn.addEventListener('pointerleave', () => { btn.style.filter = ''; btn.style.transform = ''; });
        btn.addEventListener('pointerdown', () => { btn.style.transform = 'scale(0.97)'; });
        btn.addEventListener('pointerup', () => { btn.style.transform = ''; });
    }

    var F = document.createElement('div');
    F.style.boxSizing = 'border-box';
    F.style.position = 'fixed';
    F.style.top = '10px';
    F.style.right = '10px';
    F.style.width = '164px';
    F.style.maxHeight = 'calc(100vh - 20px)';
    F.style.overflowY = 'auto';
    F.style.display = 'flex';
    F.style.flexDirection = 'column';
    F.style.padding = '8px';
    F.style.background = 'rgba(17, 24, 32, 0.94)';
    F.style.border = '1px solid rgba(0, 229, 255, 0.25)';
    F.style.borderRadius = '14px';
    F.style.color = '#e8edf2';
    F.style.zIndex = '9999';
    F.style.fontSize = '12px';
    F.style.fontFamily = "'DM Sans', sans-serif";
    F.style.boxShadow = '0 14px 32px rgba(0, 0, 0, 0.45)';
    F.style.backdropFilter = 'blur(8px)';
    document.body.appendChild(F);

    let isMinimized = false;
    let headerBar = document.createElement('div');
    headerBar.style.boxSizing = 'border-box';
    headerBar.style.display = 'flex';
    headerBar.style.alignItems = 'center';
    headerBar.style.justifyContent = 'space-between';
    headerBar.style.gap = '4px';
    headerBar.style.width = '100%';
    headerBar.style.flexShrink = '0';
    headerBar.style.background = 'rgba(0, 229, 255, 0.08)';
    headerBar.style.border = '1px solid rgba(0, 229, 255, 0.2)';
    headerBar.style.borderRadius = '9px';
    headerBar.style.padding = '5px 7px';
    headerBar.style.marginBottom = '6px';

    let brandLink = document.createElement('a');
    brandLink.href = '#';
    brandLink.innerText = 'Painel Universal';
    brandLink.style.cssText = 'color: #00e5ff !important;font-weight: 800 !important;font-size: 10px !important;line-height: 1.2 !important;text-decoration: none !important;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;cursor: pointer !important;visibility: visible !important;opacity: 1 !important;';

    let minBtn = document.createElement('button');
    minBtn.type = 'button';
    minBtn.innerText = '▾';
    minBtn.style.boxSizing = 'border-box';
    minBtn.style.flexShrink = '0';
    minBtn.style.border = 'none';
    minBtn.style.background = 'transparent';
    minBtn.style.setProperty('color', '#00e5ff', 'important');
    minBtn.style.fontWeight = '800';
    minBtn.style.fontSize = '11px';
    minBtn.style.lineHeight = '1';
    minBtn.style.padding = '0 2px';
    minBtn.style.cursor = 'pointer';

    headerBar.appendChild(brandLink);
    headerBar.appendChild(minBtn);
    F.appendChild(headerBar);

    let content = document.createElement('div');
    F.appendChild(content);

    function toggleMinimize() {
        isMinimized = !isMinimized;
        content.style.display = isMinimized ? 'none' : 'block';
        minBtn.innerText = isMinimized ? '▸' : '▾';
        headerBar.style.justifyContent = isMinimized ? 'center' : 'space-between';
        headerBar.style.marginBottom = isMinimized ? '0' : '6px';
        F.style.width = isMinimized ? '44px' : '164px';
    }

    headerBar.onclick = toggleMinimize;
    minBtn.onclick = e => {
        e.stopPropagation();
        toggleMinimize();
    };

    let btnPhoto = document.createElement('button');
    btnPhoto.innerText = '⊕ Selecionar Foto';
    styleButton(btnPhoto, {
        width: '100%',
        marginTop: '2px',
        padding: '9px 10px',
        borderRadius: '10px',
        border: 'none',
        background: 'linear-gradient(135deg, #00ff88, #00b060)',
        color: '#04121a',
        fontWeight: '800',
        fontSize: '11px',
        cursor: 'pointer'
    });
    content.appendChild(btnPhoto);

    let btnDelete = document.createElement('button');
    btnDelete.innerText = '✕ Excluir';
    styleButton(btnDelete, {
        width: '100%',
        marginTop: '6px',
        padding: '7px 8px',
        display: 'none',
        borderRadius: '10px',
        border: '1px solid rgba(255, 68, 102, 0.35)',
        background: 'rgba(255, 68, 102, 0.14)',
        color: '#ff4466',
        fontWeight: '700',
        fontSize: '11px',
        cursor: 'pointer'
    });
    content.appendChild(btnDelete);

    let currentMediaUrl = null, currentImageObj = null;
    let zoomLevel = 1, noiseIntensity = 12, offsetX = 0, offsetY = 0;
    let resolution = { 'width': 720, 'height': 1280 };

    function clampOffset(val) {
        return Math.max(-120, Math.min(120, val));
    }

    function updateTransform() {
        var target = document.querySelector('video#main-video') || document.querySelector('img[data-test-video="true"]') || document.querySelector('video');
        if (target) {
            target.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${zoomLevel})`;
        }
    }

    let joyWrap = document.createElement('div');
    joyWrap.style.marginTop = '8px';
    joyWrap.style.padding = '8px';
    joyWrap.style.borderRadius = '10px';
    joyWrap.style.background = '#161e28';
    joyWrap.style.border = '1px solid rgba(0, 229, 255, 0.16)';
    joyWrap.style.display = 'flex';
    joyWrap.style.flexDirection = 'column';
    joyWrap.style.alignItems = 'center';
    joyWrap.style.gap = '6px';

    let joyHeader = document.createElement('div');
    joyHeader.style.width = '100%';
    joyHeader.style.display = 'flex';
    joyHeader.style.justifyContent = 'space-between';
    joyHeader.style.alignItems = 'center';
    joyHeader.style.fontSize = '10px';
    joyHeader.style.color = '#b8c4cf';
    joyHeader.style.fontWeight = '700';

    let joyTitle = document.createElement('span');
    joyTitle.innerText = '❖ Joystick';

    let joyCoord = document.createElement('span');
    joyCoord.innerText = '0, 0';
    joyCoord.style.color = '#00e5ff';
    joyCoord.style.fontVariantNumeric = 'tabular-nums';

    joyHeader.appendChild(joyTitle);
    joyHeader.appendChild(joyCoord);
    joyWrap.appendChild(joyHeader);

    let joyContainer = document.createElement('div');
    joyContainer.style.position = 'relative';
    joyContainer.style.width = '140px';
    joyContainer.style.height = '140px';
    joyContainer.style.display = 'flex';
    joyContainer.style.alignItems = 'center';
    joyContainer.style.justifyContent = 'center';

    let joyPad = document.createElement('div');
    joyPad.style.position = 'absolute';
    joyPad.style.left = '50%';
    joyPad.style.top = '50%';
    joyPad.style.transform = 'translate(-50%, -50%)';
    joyPad.style.width = '84px';
    joyPad.style.height = '84px';
    joyPad.style.borderRadius = '50%';
    joyPad.style.background = 'radial-gradient(circle at center, rgba(0, 229, 255, 0.12) 0%, #111820 75%)';
    joyPad.style.border = '1px solid rgba(0, 229, 255, 0.3)';
    joyPad.style.touchAction = 'none';
    joyPad.style.userSelect = 'none';
    joyPad.style.cursor = 'grab';

    let joyKnob = document.createElement('div');
    joyKnob.style.position = 'absolute';
    joyKnob.style.left = '50%';
    joyKnob.style.top = '50%';
    joyKnob.style.width = '28px';
    joyKnob.style.height = '28px';
    joyKnob.style.marginLeft = '-14px';
    joyKnob.style.marginTop = '-14px';
    joyKnob.style.borderRadius = '50%';
    joyKnob.style.background = 'linear-gradient(135deg, #00e5ff, #0099cc)';
    joyKnob.style.border = '2px solid #e8edf2';
    joyKnob.style.boxShadow = '0 4px 12px rgba(0, 229, 255, 0.35)';
    joyKnob.style.pointerEvents = 'none';

    joyPad.appendChild(joyKnob);
    joyContainer.appendChild(joyPad);

    const directionButtons = [
        { label: '▲', pos: { top: '0px', left: '50%', transform: 'translateX(-50%)' }, dir: [0, -1] },
        { label: '▼', pos: { bottom: '0px', left: '50%', transform: 'translateX(-50%)' }, dir: [0, 1] },
        { label: '◄', pos: { top: '50%', left: '0px', transform: 'translateY(-50%)' }, dir: [-1, 0] },
        { label: '►', pos: { top: '50%', right: '0px', transform: 'translateY(-50%)' }, dir: [1, 0] }
    ];

    const dirStep = 8;
    let directionPressed = { up: false, down: false, left: false, right: false };

    directionButtons.forEach(({ label, pos, dir }, idx) => {
        let btn = document.createElement('button');
        btn.innerText = label;
        btn.style.position = 'absolute';
        btn.style.width = '24px';
        btn.style.height = '24px';
        btn.style.padding = '0';
        btn.style.borderRadius = '6px';
        btn.style.border = '1px solid rgba(0, 229, 255, 0.4)';
        btn.style.background = 'rgba(0, 229, 255, 0.12)';
        btn.style.color = '#00e5ff';
        btn.style.fontWeight = '800';
        btn.style.fontSize = '11px';
        btn.style.cursor = 'pointer';
        btn.style.transition = 'all 0.1s ease';
        Object.assign(btn.style, pos);

        const keyMap = ['up', 'down', 'left', 'right'];
        const key = keyMap[idx];

        btn.addEventListener('pointerdown', () => {
            directionPressed[key] = true;
            btn.style.background = 'rgba(0, 229, 255, 0.35)';
            btn.style.transform = (pos.transform || '') + ' scale(0.9)';
        });
        btn.addEventListener('pointerup', () => {
            directionPressed[key] = false;
            btn.style.background = 'rgba(0, 229, 255, 0.12)';
            btn.style.transform = pos.transform || '';
        });
        btn.addEventListener('pointercancel', () => {
            directionPressed[key] = false;
            btn.style.background = 'rgba(0, 229, 255, 0.12)';
            btn.style.transform = pos.transform || '';
        });
        joyContainer.appendChild(btn);
    });

    joyWrap.appendChild(joyContainer);
    content.appendChild(joyWrap);

    let draggingJoy = false;
    const maxRadius = 26;
    const baseMaxOffset = 60;
    let currentDx = 0, currentDy = 0;

    function syncJoystickUI(dx, dy, shouldUpdate = true) {
        currentDx = dx;
        currentDy = dy;
        joyKnob.style.transition = draggingJoy ? 'none' : 'transform 0.12s ease';
        joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
        if (shouldUpdate) {
            const zoomFactor = Math.max(1, zoomLevel);
            const scaledMax = baseMaxOffset / zoomFactor;
            offsetX = clampOffset(Math.round((dx / maxRadius) * scaledMax));
            offsetY = clampOffset(Math.round((dy / maxRadius) * scaledMax));
            joyCoord.innerText = `${offsetX}, ${offsetY}`;
            updateTransform();
        }
    }

    function updateJoystick
