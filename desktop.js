// desktop.js — XP-style desktop: taskbar, icons, windows

const TASKBAR_H = 30; // px — kept in sync with CSS

// ── Drag helper ───────────────────────────────────────────────────────────────
function makeDraggable(el, handle) {
    let dragging = false;
    let ox = 0, oy = 0;

    handle.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        dragging = true;
        const rect = el.getBoundingClientRect();
        ox = e.clientX - rect.left;
        oy = e.clientY - rect.top;
        el.style.transform = 'none';
        e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
        if (!dragging) return;
        let x = e.clientX - ox;
        let y = e.clientY - oy;
        const maxY = window.innerHeight - TASKBAR_H - el.offsetHeight;
        x = Math.max(0, Math.min(window.innerWidth - el.offsetWidth, x));
        y = Math.max(0, Math.min(maxY, y));
        el.style.left = x + 'px';
        el.style.top  = y + 'px';
    });

    document.addEventListener('mouseup', () => { dragging = false; });
}

// ── Taskbar ───────────────────────────────────────────────────────────────────
let taskbarWindowsEl = null;

function createTaskbar() {
    const bar = document.createElement('div');
    bar.id = 'xp-taskbar';

    // Start button
    const startBtn = document.createElement('button');
    startBtn.id = 'xp-start-btn';
    startBtn.innerHTML = '<span class="xp-start-flag">⊞</span> Start';

    // Window tabs area
    const tabs = document.createElement('div');
    tabs.id = 'xp-taskbar-windows';
    taskbarWindowsEl = tabs;

    // Terminal tab (permanent — always in taskbar)
    const termTab = document.createElement('button');
    termTab.className = 'xp-taskbar-tab xp-tab-active';
    termTab.innerHTML = '🖥️ Terminal';
    termTab.addEventListener('click', () => {
        const term = document.getElementById('terminal');
        term.style.display = 'flex';
        document.getElementById('terminal-input').focus();
    });
    tabs.appendChild(termTab);

    // System tray
    const tray = document.createElement('div');
    tray.id = 'xp-tray';

    const clock = document.createElement('span');
    clock.id = 'xp-clock';
    tray.appendChild(clock);

    function updateClock() {
        const now  = new Date();
        const h    = String(now.getHours()).padStart(2, '0');
        const m    = String(now.getMinutes()).padStart(2, '0');
        clock.textContent = `${h}:${m}`;
    }
    updateClock();
    setInterval(updateClock, 10000);

    bar.appendChild(startBtn);
    bar.appendChild(tabs);
    bar.appendChild(tray);
    document.body.appendChild(bar);

    // Start menu
    createStartMenu(startBtn);
}

function createStartMenu(startBtn) {
    const menu = document.createElement('div');
    menu.id = 'xp-start-menu';
    menu.style.display = 'none';

    menu.innerHTML = `
        <div class="xp-start-user">
            <span class="xp-start-avatar">👤</span>
            <span class="xp-start-name">Iñaki Palacios</span>
        </div>
        <div class="xp-start-items">
            <button class="xp-start-item" data-action="mycomputer">
                <span>🖥️</span> My Computer
            </button>
            <button class="xp-start-item" data-action="recycle">
                <span>🗑️</span> Recycle Bin
            </button>
            <div class="xp-start-sep"></div>
            <button class="xp-start-item" data-action="shutdown">
                <span>🔌</span> Shut Down
            </button>
        </div>
    `;

    document.body.appendChild(menu);

    startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const visible = menu.style.display !== 'none';
        menu.style.display = visible ? 'none' : 'block';
    });

    menu.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        menu.style.display = 'none';
        const action = btn.dataset.action;
        if (action === 'mycomputer') openMyComputer();
        if (action === 'recycle')    openRecycleBin();
        if (action === 'shutdown')   openShutdownDialog();
    });

    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && e.target !== startBtn) {
            menu.style.display = 'none';
        }
    });
}

function openShutdownDialog() {
    if (document.getElementById('xp-shutdown-dialog')) return;
    const dlg = document.createElement('div');
    dlg.id = 'xp-shutdown-dialog';
    dlg.innerHTML = `
        <div class="xp-shutdown-inner">
            <div class="xp-shutdown-title">Shut Down Windows</div>
            <div class="xp-shutdown-body">
                <div class="xp-shutdown-icon">🪟</div>
                <div class="xp-shutdown-text">What do you want the computer to do?</div>
                <select class="xp-shutdown-select">
                    <option>Stand by</option>
                    <option>Shut down</option>
                    <option>Restart</option>
                </select>
            </div>
            <div class="xp-shutdown-btns">
                <button id="xp-sd-ok">OK</button>
                <button id="xp-sd-cancel">Cancel</button>
                <button id="xp-sd-help">Help</button>
            </div>
        </div>
    `;
    document.body.appendChild(dlg);

    dlg.querySelector('#xp-sd-cancel').addEventListener('click', () => dlg.remove());
    dlg.querySelector('#xp-sd-help').addEventListener('click', () => {
        alert('Nice try.');
    });
    dlg.querySelector('#xp-sd-ok').addEventListener('click', () => {
        const val = dlg.querySelector('.xp-shutdown-select').value;
        if (val === 'Shut down') {
            document.body.innerHTML = '<div style="background:#000;color:#0f0;font-family:monospace;padding:40px;font-size:18px;">It is now safe to turn off your computer.</div>';
        } else if (val === 'Restart') {
            window.location.reload();
        } else {
            dlg.remove();
        }
    });
}

// ── XP Window factory ─────────────────────────────────────────────────────────
let topZ = 50;

function bringToFront(win) {
    topZ++;
    win.style.zIndex = topZ;
}

function addTaskbarTab(win, titleText, icon) {
    if (!taskbarWindowsEl) return;
    const tab = document.createElement('button');
    tab.className = 'xp-taskbar-tab xp-tab-active';
    const label = titleText.split(' —')[0].substring(0, 22);
    tab.innerHTML = `${icon} ${label}`;

    tab.addEventListener('click', () => {
        if (win.style.display === 'none') {
            win.style.display = 'flex';
            bringToFront(win);
            tab.classList.add('xp-tab-active');
        } else {
            win.style.display = 'none';
            tab.classList.remove('xp-tab-active');
        }
    });

    taskbarWindowsEl.appendChild(tab);
    return tab;
}

function makeXPWindow({ id, title, width, height, x, y, content }) {
    const existing = document.getElementById(id);
    if (existing) {
        bringToFront(existing);
        existing.style.display = 'flex';
        // Re-activate tab if present
        existing._tab && existing._tab.classList.add('xp-tab-active');
        return existing;
    }

    const win = document.createElement('div');
    win.id        = id;
    win.className = 'xp-window';
    win.style.cssText = `left:${x}px;top:${y}px;width:${width}px;height:${height}px;z-index:${++topZ}`;

    const titlebar = document.createElement('div');
    titlebar.className = 'xp-titlebar';
    titlebar.innerHTML = `
        <span class="xp-title-icon">${title.icon || ''}</span>
        <span class="xp-title-text">${title.text}</span>
        <div class="xp-window-btns">
            <button class="xp-btn xp-min"   title="Minimize">&#x2013;</button>
            <button class="xp-btn xp-max"   title="Maximize">&#x25A1;</button>
            <button class="xp-btn xp-close" title="Close">&#x2715;</button>
        </div>
    `;

    const body = document.createElement('div');
    body.className = 'xp-window-body';
    body.appendChild(content);

    win.appendChild(titlebar);
    win.appendChild(body);
    document.body.appendChild(win);

    // Taskbar tab
    const tab = addTaskbarTab(win, title.text, title.icon || '🪟');
    win._tab = tab;

    win.addEventListener('mousedown', () => bringToFront(win));
    makeDraggable(win, titlebar);

    // Minimize
    titlebar.querySelector('.xp-min').addEventListener('click', () => {
        win.style.display = 'none';
        tab && tab.classList.remove('xp-tab-active');
    });

    // Close — removes tab
    titlebar.querySelector('.xp-close').addEventListener('click', () => {
        win.style.display = 'none';
        tab && tab.classList.remove('xp-tab-active');
    });

    // Maximize toggle
    let maximized = false;
    let savedStyle = {};
    titlebar.querySelector('.xp-max').addEventListener('click', () => {
        if (!maximized) {
            savedStyle = { left: win.style.left, top: win.style.top, width: win.style.width, height: win.style.height };
            win.style.left   = '0px';
            win.style.top    = '0px';
            win.style.width  = '100vw';
            win.style.height = (window.innerHeight - TASKBAR_H) + 'px';
            maximized = true;
        } else {
            Object.assign(win.style, savedStyle);
            maximized = false;
        }
    });

    return win;
}

// ── My Computer window ────────────────────────────────────────────────────────
const DRIVES = [
    { icon: '💾', label: 'Resume',   sub: '(C:)', cmd: 'cd resume'   },
    { icon: '📁', label: 'Projects', sub: '(D:)', cmd: 'cd projects' },
    { icon: '📁', label: 'Hobbies',  sub: '(E:)', cmd: 'cd hobbies'  },
    { icon: '📁', label: 'Contact',  sub: '(F:)', cmd: 'cd contact'  },
];

function openMyComputer() {
    const folderBody = document.createElement('div');
    folderBody.className = 'xp-folder-body';

    const heading = document.createElement('div');
    heading.className = 'xp-folder-heading';
    heading.textContent = 'Hard Disk Drives';
    folderBody.appendChild(heading);

    DRIVES.forEach(({ icon, label, sub, cmd }) => {
        const item = document.createElement('div');
        item.className = 'xp-folder-item';
        item.innerHTML = `
            <div class="xp-file-icon">${icon}</div>
            <div class="xp-file-label">${label}<br><span class="xp-drive-sub">${sub}</span></div>
        `;

        item.addEventListener('click', () => {
            folderBody.querySelectorAll('.xp-folder-item').forEach(el => el.classList.remove('selected'));
            item.classList.add('selected');
        });

        item.addEventListener('dblclick', () => {
            // Run command in terminal and bring it to front
            document.dispatchEvent(new CustomEvent('terminal-run', { detail: { cmd } }));
            const term = document.getElementById('terminal');
            term.style.display = 'flex';
            document.getElementById('terminal-input').focus();
        });

        folderBody.appendChild(item);
    });

    makeXPWindow({
        id:      'xp-mycomputer-win',
        title:   { icon: '🖥️', text: 'My Computer' },
        width:   460,
        height:  300,
        x:       Math.max(0, window.innerWidth  / 2 - 230),
        y:       Math.max(0, window.innerHeight / 2 - 150),
        content: folderBody,
    });
}

// ── Recycle Bin window ────────────────────────────────────────────────────────
function openRecycleBin() {
    const folderBody = document.createElement('div');
    folderBody.className = 'xp-folder-body';

    const item = document.createElement('div');
    item.className = 'xp-folder-item';
    item.innerHTML = `
        <div class="xp-file-icon">🌐</div>
        <div class="xp-file-label">Old Portfolio</div>
    `;

    item.addEventListener('dblclick', () => openOldSite());
    item.addEventListener('click', () => {
        folderBody.querySelectorAll('.xp-folder-item').forEach(el => el.classList.remove('selected'));
        item.classList.add('selected');
    });

    folderBody.appendChild(item);

    makeXPWindow({
        id:      'xp-recycle-win',
        title:   { icon: '🗑️', text: 'Recycle Bin' },
        width:   420,
        height:  280,
        x:       Math.max(0, window.innerWidth  / 2 - 210),
        y:       Math.max(0, window.innerHeight / 2 - 140),
        content: folderBody,
    });
}

// ── Old site iframe window ────────────────────────────────────────────────────
function openOldSite() {
    const existing = document.getElementById('xp-oldsite-win');
    if (existing) { bringToFront(existing); existing.style.display = 'flex'; return; }

    const container = document.createElement('div');
    container.style.cssText = 'width:100%;height:100%;display:flex;flex-direction:column;';

    const addrBar = document.createElement('div');
    addrBar.className = 'xp-addr-bar';
    addrBar.innerHTML = `<span class="xp-addr-label">Address</span>
        <span class="xp-addr-value">C:\\My Documents\\Old Portfolio\\index.html</span>`;

    const iframe = document.createElement('iframe');
    iframe.id  = 'xp-oldsite-iframe';
    iframe.src = './legacy/index.html';
    iframe.style.cssText = 'flex:1;border:none;width:100%;background:#fff;';

    container.appendChild(addrBar);
    container.appendChild(iframe);

    makeXPWindow({
        id:      'xp-oldsite-win',
        title:   { icon: '🌐', text: 'Old Portfolio — Windows Internet Explorer' },
        width:   820,
        height:  560,
        x:       Math.max(0, window.innerWidth  / 2 - 410),
        y:       Math.max(0, window.innerHeight / 2 - 280),
        content: container,
    });
}

// ── Desktop icon factory ──────────────────────────────────────────────────────
function createDesktopIcon({ id, emoji, label, x, y, onDblClick }) {
    const icon = document.createElement('div');
    icon.id        = id;
    icon.className = 'desktop-icon';
    icon.style.cssText = `left:${x}px;top:${y}px;`;
    icon.innerHTML = `
        <div class="desktop-icon-img">${emoji}</div>
        <div class="desktop-icon-label">${label}</div>
    `;
    document.body.appendChild(icon);
    makeDraggable(icon, icon);

    let clicks = 0, clickTimer = null;
    icon.addEventListener('click', (e) => {
        e.stopPropagation();
        clicks++;
        if (clicks === 1) {
            document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
            icon.classList.add('selected');
            clickTimer = setTimeout(() => { clicks = 0; }, 350);
        } else if (clicks >= 2) {
            clearTimeout(clickTimer);
            clicks = 0;
            onDblClick();
        }
    });

    document.addEventListener('click', (e) => {
        if (!icon.contains(e.target)) icon.classList.remove('selected');
    });

    return icon;
}

// ── My Pictures window ────────────────────────────────────────────────────────
const PHOTOS = [
    { src: './me3.jpg',    label: 'Iñaki'       },
    { src: './soccer.png', label: 'Soccer'       },
    { src: './drone.png',  label: 'FPV Drones'   },
    { src: './snow2.png',  label: 'Snowboarding' },
];

function openPhotoViewer(src, label) {
    const existing = document.getElementById('xp-photo-viewer-win');
    if (existing) existing.remove();

    const body = document.createElement('div');
    body.className = 'xp-photo-viewer-body';
    const img = document.createElement('img');
    img.src       = src;
    img.alt       = label;
    img.className = 'xp-photo-full';
    body.appendChild(img);

    makeXPWindow({
        id:      'xp-photo-viewer-win',
        title:   { icon: '🖼️', text: `${label} — Windows Photo Viewer` },
        width:   560,
        height:  460,
        x:       Math.max(0, window.innerWidth  / 2 - 280),
        y:       Math.max(0, window.innerHeight / 2 - 230),
        content: body,
    });
}

function openMyPictures() {
    const body = document.createElement('div');
    body.className = 'xp-pictures-body';

    PHOTOS.forEach(({ src, label }) => {
        const card = document.createElement('div');
        card.className = 'xp-photo-card';
        const img = document.createElement('img');
        img.src       = src;
        img.alt       = label;
        img.className = 'xp-photo-thumb';
        const lbl = document.createElement('div');
        lbl.className   = 'xp-photo-label';
        lbl.textContent = label;
        card.appendChild(img);
        card.appendChild(lbl);

        card.addEventListener('click', () => {
            body.querySelectorAll('.xp-photo-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
        });
        card.addEventListener('dblclick', () => openPhotoViewer(src, label));
        body.appendChild(card);
    });

    makeXPWindow({
        id:      'xp-pictures-win',
        title:   { icon: '🖼️', text: 'My Pictures' },
        width:   480,
        height:  320,
        x:       Math.max(0, window.innerWidth  / 2 - 240),
        y:       Math.max(0, window.innerHeight / 2 - 160),
        content: body,
    });
}

// ── Snake game ────────────────────────────────────────────────────────────────
function openSnakeGame() {
    const existing = document.getElementById('xp-snake-win');
    if (existing) { bringToFront(existing); existing.style.display = 'flex'; return; }

    const CELL = 20, COLS = 20, ROWS = 17;
    const CW = CELL * COLS, CH = CELL * ROWS; // 400 × 340

    const container = document.createElement('div');
    container.className = 'xp-snake-container';

    const scoreBar = document.createElement('div');
    scoreBar.className = 'xp-snake-score';
    scoreBar.textContent = 'Score: 0  ·  Arrow keys or WASD  ·  Enter to restart';

    const canvas = document.createElement('canvas');
    canvas.width    = CW;
    canvas.height   = CH;
    canvas.tabIndex = 0;
    canvas.className = 'xp-snake-canvas';

    container.appendChild(scoreBar);
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let snake, dir, nextDir, food, score, gameOver, loopId;

    function randFood() {
        let p;
        do { p = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }; }
        while (snake.some(s => s.x === p.x && s.y === p.y));
        return p;
    }

    function init() {
        snake    = [{ x: 10, y: 8 }, { x: 9, y: 8 }, { x: 8, y: 8 }];
        dir      = { x: 1, y: 0 };
        nextDir  = { x: 1, y: 0 };
        food     = randFood();
        score    = 0;
        gameOver = false;
        scoreBar.textContent = 'Score: 0';
        clearInterval(loopId);
        loopId = setInterval(tick, 115);
        canvas.focus();
    }

    function tick() {
        dir = nextDir;
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
        if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS ||
            snake.some(s => s.x === head.x && s.y === head.y)) {
            clearInterval(loopId);
            gameOver = true;
            draw();
            return;
        }
        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
            score++;
            scoreBar.textContent = `Score: ${score}`;
            food = randFood();
        } else {
            snake.pop();
        }
        draw();
    }

    function draw() {
        ctx.fillStyle = '#0d0d0d';
        ctx.fillRect(0, 0, CW, CH);

        // Subtle grid
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 0.5;
        for (let c = 0; c <= COLS; c++) { ctx.beginPath(); ctx.moveTo(c*CELL,0); ctx.lineTo(c*CELL,CH); ctx.stroke(); }
        for (let r = 0; r <= ROWS; r++) { ctx.beginPath(); ctx.moveTo(0,r*CELL); ctx.lineTo(CW,r*CELL); ctx.stroke(); }

        // Food
        ctx.fillStyle = '#ff5f57';
        ctx.fillRect(food.x*CELL+3, food.y*CELL+3, CELL-6, CELL-6);

        // Snake
        snake.forEach((s, i) => {
            ctx.fillStyle = i === 0 ? '#4af626' : '#28a010';
            ctx.fillRect(s.x*CELL+1, s.y*CELL+1, CELL-2, CELL-2);
        });

        if (gameOver) {
            ctx.fillStyle = 'rgba(0,0,0,0.6)';
            ctx.fillRect(0, 0, CW, CH);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#4af626';
            ctx.font = 'bold 26px "JetBrains Mono", monospace';
            ctx.fillText('GAME OVER', CW/2, CH/2 - 22);
            ctx.fillStyle = '#f0f0f0';
            ctx.font = '14px "JetBrains Mono", monospace';
            ctx.fillText(`Score: ${score}`, CW/2, CH/2 + 8);
            ctx.fillStyle = '#666';
            ctx.font = '12px "JetBrains Mono", monospace';
            ctx.fillText('Press Enter to restart', CW/2, CH/2 + 34);
            ctx.textAlign = 'left';
        }
    }

    canvas.addEventListener('keydown', (e) => {
        if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
        if (gameOver) { if (e.key === 'Enter') init(); return; }
        const map = {
            ArrowUp:    { x:  0, y: -1 }, w: { x:  0, y: -1 },
            ArrowDown:  { x:  0, y:  1 }, s: { x:  0, y:  1 },
            ArrowLeft:  { x: -1, y:  0 }, a: { x: -1, y:  0 },
            ArrowRight: { x:  1, y:  0 }, d: { x:  1, y:  0 },
        };
        const nd = map[e.key];
        if (nd && !(nd.x === -dir.x && nd.y === -dir.y)) nextDir = nd;
    });

    container.addEventListener('mousedown', () => canvas.focus());

    const win = makeXPWindow({
        id:      'xp-snake-win',
        title:   { icon: '🐍', text: 'Snake' },
        width:   CW + 2,
        height:  CH + 58,  // titlebar(28) + score bar(30) + canvas
        x:       Math.max(0, window.innerWidth  / 2 - (CW+2) / 2),
        y:       Math.max(0, (window.innerHeight - TASKBAR_H) / 2 - (CH+58) / 2),
        content: container,
    });

    win.querySelector('.xp-close').addEventListener('click', () => clearInterval(loopId));

    init();
    setTimeout(() => canvas.focus(), 150);
}

// ── Init ──────────────────────────────────────────────────────────────────────
createTaskbar();

const ICON_W   = 72;
const ICON_H   = 80;
const ICON_R   = 28;
const ICON_GAP = 12;

const colLeft = window.innerWidth  - ICON_W - ICON_R;
const row0    = window.innerHeight - TASKBAR_H - ICON_H - 16; // Recycle Bin
const row1    = row0 - ICON_H - ICON_GAP;                     // My Computer
const row2    = row1 - ICON_H - ICON_GAP;                     // My Pictures
const row3    = row2 - ICON_H - ICON_GAP;                     // Snake

createDesktopIcon({ id: 'recycle-bin-icon',  emoji: '🗑️', label: 'Recycle Bin',  x: colLeft, y: row0, onDblClick: openRecycleBin  });
createDesktopIcon({ id: 'my-computer-icon',  emoji: '🖥️', label: 'My Computer',  x: colLeft, y: row1, onDblClick: openMyComputer  });
createDesktopIcon({ id: 'my-pictures-icon',  emoji: '🖼️', label: 'My Pictures',  x: colLeft, y: row2, onDblClick: openMyPictures  });
createDesktopIcon({ id: 'snake-icon',        emoji: '🐍', label: 'Snake.exe',    x: colLeft, y: row3, onDblClick: openSnakeGame   });
