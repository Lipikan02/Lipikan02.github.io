// terminal.js — terminal core: boot, input, output, drag, resize
import { executeCommand, getCompletions } from './commands.js';

// ── State ─────────────────────────────────────────────────────────────────────
const state      = { cwd: '~' };
const cmdHistory = [];
let   histIdx    = -1;
let   positioned = false; // true once drag/resize has pinned left/top explicitly

// ── DOM refs ──────────────────────────────────────────────────────────────────
const terminal    = document.getElementById('terminal');
const titlebar    = document.getElementById('terminal-titlebar');
const outputEl    = document.getElementById('terminal-output');
const inputEl     = document.getElementById('terminal-input');
const promptLabel = document.getElementById('terminal-prompt-label');

// ── Utilities ─────────────────────────────────────────────────────────────────
function esc(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function getPromptText() {
    const path = state.cwd === '~' ? '~' : `~/${state.cwd}`;
    return `inaki@portfolio:${path}$ `;
}

function updatePromptLabel() {
    promptLabel.textContent = getPromptText();
}

function scrollToBottom() {
    outputEl.scrollTop = outputEl.scrollHeight;
}

// ── Output helpers ────────────────────────────────────────────────────────────
function appendRawHTML(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    outputEl.appendChild(div);
    scrollToBottom();
}

function appendCommandBlock(cmd) {
    const block  = document.createElement('div');
    block.className = 'output-block';
    const cmdDiv = document.createElement('div');
    cmdDiv.className = 'output-command';
    cmdDiv.innerHTML =
        `<span class="out-prompt">${esc(getPromptText())}</span>` +
        `<span class="out-cmd">${esc(cmd)}</span>`;
    block.appendChild(cmdDiv);
    outputEl.appendChild(block);
    return block;
}

function appendResultToBlock(block, html) {
    const div = document.createElement('div');
    div.className = 'output-result';
    div.innerHTML = html;
    // Wire up .clickable links
    div.querySelectorAll('.clickable[data-url]').forEach(el => {
        el.addEventListener('click', () => {
            const url = el.dataset.url;
            if (url.startsWith('mailto:')) {
                window.location.href = url;
            } else {
                window.open(url, '_blank');
            }
        });
    });
    block.appendChild(div);
    scrollToBottom();
}

// ── Command submission ────────────────────────────────────────────────────────
function submitCommand(cmd) {
    const block = appendCommandBlock(cmd);
    const res   = executeCommand(cmd, state);

    if (res.clear) {
        outputEl.innerHTML = '';
    } else {
        if (res.html)    appendResultToBlock(block, res.html);
        if (res.download) triggerDownload(res.download);
        if (res.openUrl)  window.open(res.openUrl, '_blank');
    }

    updatePromptLabel();
    scrollToBottom();
    inputEl.focus();
}

function triggerDownload(filename) {
    const a    = document.createElement('a');
    a.href     = filename;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// ── Input handling ────────────────────────────────────────────────────────────
inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const cmd = inputEl.value.trim();
        inputEl.value = '';
        histIdx = -1;
        if (cmd) {
            if (cmdHistory[0] !== cmd) cmdHistory.unshift(cmd);
            submitCommand(cmd);
        } else {
            appendCommandBlock('');
            scrollToBottom();
        }
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (histIdx < cmdHistory.length - 1) {
            histIdx++;
            inputEl.value = cmdHistory[histIdx];
        }
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (histIdx > 0) {
            histIdx--;
            inputEl.value = cmdHistory[histIdx];
        } else {
            histIdx = -1;
            inputEl.value = '';
        }
    } else if (e.key === 'Tab') {
        e.preventDefault();
        autocomplete();
    }
});

function autocomplete() {
    const val     = inputEl.value;
    const lower   = val.toLowerCase();
    const allCmds = ['ls', 'cd ', 'pwd', 'whoami', 'help', 'clear', 'wget cv', 'open linkedin', 'open instagram', 'man '];

    if (lower.startsWith('cd ')) {
        const partial  = lower.slice(3);
        const targets  = getCompletions(state);
        const match    = targets.find(t => t.startsWith(partial));
        if (match) inputEl.value = 'cd ' + match;
    } else if (lower.startsWith('open ')) {
        const partial = lower.slice(5);
        const match   = ['linkedin', 'instagram'].find(o => o.startsWith(partial));
        if (match) inputEl.value = 'open ' + match;
    } else {
        const match = allCmds.find(c => c.startsWith(lower));
        if (match) inputEl.value = match;
    }
}

// Click anywhere in terminal body to focus input
document.getElementById('terminal-body').addEventListener('click', () => inputEl.focus());

// ── Drag ──────────────────────────────────────────────────────────────────────
let dragging   = false;
let dragOffset = { x: 0, y: 0 };

function resolveTransform() {
    if (positioned) return;
    const rect = terminal.getBoundingClientRect();
    terminal.style.left      = rect.left + 'px';
    terminal.style.top       = rect.top  + 'px';
    terminal.style.transform = 'none';
    positioned = true;
}

titlebar.addEventListener('mousedown', (e) => {
    if (window.innerWidth <= 768) return;
    resolveTransform();
    dragging = true;
    const rect   = terminal.getBoundingClientRect();
    dragOffset.x = e.clientX - rect.left;
    dragOffset.y = e.clientY - rect.top;
    e.preventDefault();
});

// Touch drag for non-mobile (unused on mobile since full-screen)
titlebar.addEventListener('touchstart', (e) => {
    if (window.innerWidth <= 768) return;
    resolveTransform();
    const t = e.touches[0];
    dragging = true;
    const rect   = terminal.getBoundingClientRect();
    dragOffset.x = t.clientX - rect.left;
    dragOffset.y = t.clientY - rect.top;
}, { passive: true });

// ── Resize ────────────────────────────────────────────────────────────────────
let resizing    = false;
let resizeDir   = '';
let resizeStart = { x: 0, y: 0 };
let resizeRect  = { left: 0, top: 0, width: 0, height: 0 };

const MIN_W = 420;
const MIN_H = 300;

document.querySelectorAll('.resize-handle').forEach(handle => {
    handle.addEventListener('mousedown', (e) => {
        if (window.innerWidth <= 768) return;
        resolveTransform();
        resizing    = true;
        resizeDir   = handle.dataset.dir;
        resizeStart = { x: e.clientX, y: e.clientY };
        resizeRect  = {
            left:   terminal.offsetLeft,
            top:    terminal.offsetTop,
            width:  terminal.offsetWidth,
            height: terminal.offsetHeight,
        };
        e.preventDefault();
        e.stopPropagation();
    });
});

function handleResize(clientX, clientY) {
    const dx  = clientX - resizeStart.x;
    const dy  = clientY - resizeStart.y;
    const dir = resizeDir;
    let { left, top, width, height } = resizeRect;

    if (dir.includes('e')) width  = Math.max(MIN_W, width  + dx);
    if (dir.includes('s')) height = Math.max(MIN_H, height + dy);
    if (dir.includes('w')) {
        const nw = Math.max(MIN_W, width - dx);
        left   = left + (width - nw);
        width  = nw;
    }
    if (dir.includes('n')) {
        const nh = Math.max(MIN_H, height - dy);
        top    = top + (height - nh);
        height = nh;
    }

    // Clamp to viewport
    left = Math.max(0, Math.min(window.innerWidth  - MIN_W, left));
    top  = Math.max(0, Math.min(window.innerHeight - MIN_H, top));

    terminal.style.left   = left   + 'px';
    terminal.style.top    = top    + 'px';
    terminal.style.width  = width  + 'px';
    terminal.style.height = height + 'px';
}

// ── Shared mouse/touch move & up ──────────────────────────────────────────────
document.addEventListener('mousemove', (e) => {
    if (dragging) {
        let x = e.clientX - dragOffset.x;
        let y = e.clientY - dragOffset.y;
        x = Math.max(0, Math.min(window.innerWidth  - terminal.offsetWidth,  x));
        y = Math.max(0, Math.min(window.innerHeight - terminal.offsetHeight, y));
        terminal.style.left = x + 'px';
        terminal.style.top  = y + 'px';
    }
    if (resizing) handleResize(e.clientX, e.clientY);
});

document.addEventListener('mouseup', () => {
    dragging = false;
    resizing = false;
});

document.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    const t = e.touches[0];
    let x = t.clientX - dragOffset.x;
    let y = t.clientY - dragOffset.y;
    x = Math.max(0, Math.min(window.innerWidth  - terminal.offsetWidth,  x));
    y = Math.max(0, Math.min(window.innerHeight - terminal.offsetHeight, y));
    terminal.style.left = x + 'px';
    terminal.style.top  = y + 'px';
}, { passive: true });

document.addEventListener('touchend', () => { dragging = false; });

// ── Boot sequence ─────────────────────────────────────────────────────────────
async function boot() {
    const now = new Date();
    const dateStr = now.toDateString() + ' ' +
        String(now.getHours()).padStart(2, '0') + ':' +
        String(now.getMinutes()).padStart(2, '0') + ':' +
        String(now.getSeconds()).padStart(2, '0');

    const lines = [
        `<span class="out-dim">Last login: ${esc(dateStr)} on ttys000</span>`,
        ``,
        `<span class="out-green">\u2588\u2588\u2557\u2588\u2588\u2588\u2557&nbsp;&nbsp; \u2588\u2588\u2557 \u2588\u2588\u2588\u2588\u2588\u2557 \u2588\u2588\u2557&nbsp; \u2588\u2588\u2557\u2588\u2588\u2557</span>`,
        `<span class="out-green">\u2588\u2588\u2551\u2588\u2588\u2588\u2588\u2557&nbsp; \u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2557\u2588\u2588\u2551 \u2588\u2588\u2554\u255d\u2588\u2588\u2551</span>`,
        `<span class="out-green">\u2588\u2588\u2551\u2588\u2588\u2554\u2588\u2588\u2557 \u2588\u2588\u2551\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2551\u2588\u2588\u2588\u2588\u2588\u2554\u255d \u2588\u2588\u2551</span>`,
        `<span class="out-green">\u2588\u2588\u2551\u2588\u2588\u2551\u255a\u2588\u2588\u2557\u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2551\u2588\u2588\u2554\u2550\u2588\u2588\u2557 \u2588\u2588\u2551</span>`,
        `<span class="out-green">\u2588\u2588\u2551\u2588\u2588\u2551 \u255a\u2588\u2588\u2588\u2588\u2551\u2588\u2588\u2551&nbsp; \u2588\u2588\u2551\u2588\u2588\u2551&nbsp; \u2588\u2588\u2557\u2588\u2588\u2551</span>`,
        `<span class="out-green">\u255a\u2550\u255d\u255a\u2550\u255d&nbsp; \u255a\u2550\u2550\u2550\u255d\u255a\u2550\u255d&nbsp; \u255a\u2550\u255d\u255a\u2550\u255d&nbsp; \u255a\u2550\u255d\u255a\u2550\u255d</span>`,
        ``,
        `<span class="out-cyan">Welcome to I\u00f1aki Palacios\u2019 portfolio.</span>`,
        `<span class="out-dim">Type \u2018whoami\u2019 or \u2018help\u2019 to get started.</span>`,
        ``,
    ];

    for (const html of lines) {
        appendRawHTML(html);
        await sleep(30);
    }

    inputEl.focus();

    // Auto-type 'ls' after a short delay
    await sleep(800);
    for (const ch of 'ls') {
        inputEl.value += ch;
        await sleep(90);
    }
    await sleep(120);
    const cmd = inputEl.value.trim();
    inputEl.value = '';
    cmdHistory.unshift(cmd);
    submitCommand(cmd);
}

boot();

// Allow external callers (e.g. desktop.js My Computer) to run commands
document.addEventListener('terminal-run', (e) => {
    const cmd = e.detail && e.detail.cmd;
    if (!cmd) return;
    inputEl.value = '';
    if (cmdHistory[0] !== cmd) cmdHistory.unshift(cmd);
    submitCommand(cmd);
    inputEl.focus();
});
