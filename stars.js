// stars.js — ASCII star background canvas animation
const canvas = document.getElementById('stars-canvas');
const ctx    = canvas.getContext('2d');

const CHARS = ['*', '.', '+', '\u00b7'];
const COLOR = 'rgba(255, 255, 255, 0.55)';
const FONT  = '11px "JetBrains Mono", monospace';
const SPEED = 0.12;

let stars = [];

function isMobile() {
    return window.innerWidth <= 768;
}

function seed() {
    const count = isMobile() ? 80 : 200;
    stars = Array.from({ length: count }, () => ({
        x:    Math.random() * canvas.width,
        y:    Math.random() * canvas.height,
        char: CHARS[Math.floor(Math.random() * CHARS.length)],
        dx:   (Math.random() - 0.5) * SPEED * 2,
        dy:   (Math.random() - 0.5) * SPEED * 2,
    }));
}

function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    seed();
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle    = COLOR;
    ctx.font         = FONT;
    ctx.textBaseline = 'top';

    for (const s of stars) {
        ctx.fillText(s.char, s.x, s.y);
        s.x += s.dx;
        s.y += s.dy;
        if (s.x < -12)               s.x = canvas.width  + 12;
        if (s.x > canvas.width  + 12) s.x = -12;
        if (s.y < -12)               s.y = canvas.height + 12;
        if (s.y > canvas.height + 12) s.y = -12;
    }

    requestAnimationFrame(animate);
}

window.addEventListener('resize', resize);
resize();
animate();
