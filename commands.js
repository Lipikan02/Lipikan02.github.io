// commands.js — command implementations
import { CONTENT } from './content.js';

const TOP_SECTIONS = ['resume', 'projects', 'hobbies', 'contact'];

function esc(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function ok(html = '', extras = {}) {
    return { html, clear: false, download: null, openUrl: null, ...extras };
}

function toSlug(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '');
}

function getSubsections(section) {
    switch (section) {
        case 'resume':   return ['education', 'experience', 'skills'];
        case 'projects': return CONTENT.projects.map((p, i) => `${String(i + 1).padStart(2, '0')}-${toSlug(p.name)}`);
        case 'hobbies':  return CONTENT.hobbies.map((h, i) => `${String(i + 1).padStart(2, '0')}-${toSlug(h.name)}`);
        default:         return null;
    }
}

// Resolve "1", "01", or full slug to the canonical slug in options
function resolveTarget(target, options) {
    if (options.includes(target)) return target;
    const n = parseInt(target, 10);
    if (!isNaN(n) && n > 0) {
        const padded = String(n).padStart(2, '0');
        return options.find(o => o.startsWith(padded + '-')) ?? null;
    }
    return null;
}

// ── renderLs — shared by ls command and cd auto-ls ────────────────────────────
function renderLs(state) {
    const parts = state.cwd === '~' ? [] : state.cwd.split('/');

    if (parts.length === 0) {
        const items = TOP_SECTIONS.map(s => `<span class="out-dir">${s}/</span>`).join('&nbsp;&nbsp;&nbsp;');
        return `<br>${items}<br><br>`;
    }
    if (parts.length === 1) {
        const subs = getSubsections(parts[0]);
        if (!subs || subs.length === 0) return `<span class="out-dim">(empty)</span><br>`;
        const items = subs.map(s => `<span class="out-dir">${s}/</span>`).join('&nbsp;&nbsp;&nbsp;');
        return `<br>${items}<br><br>`;
    }
    return `<span class="out-dim">(empty)</span><br>`;
}

// ── ls ────────────────────────────────────────────────────────────────────────
function ls(args, state) {
    return ok(renderLs(state));
}

// ── cd ────────────────────────────────────────────────────────────────────────
function cd(args, state) {
    const target   = (args[0] || '').toLowerCase().trim();
    const cwdParts = state.cwd === '~' ? [] : state.cwd.split('/');

    // Navigate up / to root
    if (!target || target === '~') { state.cwd = '~'; return ok(''); }
    if (target === '..') {
        state.cwd = cwdParts.length >= 2 ? cwdParts[0] : '~';
        return ok('');
    }

    // Root → section
    if (cwdParts.length === 0) {
        if (!TOP_SECTIONS.includes(target)) {
            return ok(`<span class="out-red">cd: no such directory: ${esc(target)}</span><br>`);
        }
        state.cwd = target;
        if (target === 'contact') return ok(renderContact());
        return ok(renderLs(state));
    }

    // Section → subsection
    if (cwdParts.length === 1) {
        const section = cwdParts[0];
        const subs    = getSubsections(section);
        if (!subs) {
            return ok(`<span class="out-red">cd: ${esc(section)} has no subdirectories</span><br>`);
        }
        const resolved = resolveTarget(target, subs);
        if (!resolved) {
            return ok(`<span class="out-red">cd: no such directory: ${esc(target)}</span><br>`);
        }
        state.cwd = `${section}/${resolved}`;
        return ok(renderSubsection(section, resolved));
    }

    // Depth 2 → no deeper
    return ok(`<span class="out-red">cd: already at maximum depth &mdash; use cd .. to go back</span><br>`);
}

// ── pwd ───────────────────────────────────────────────────────────────────────
function pwd(args, state) {
    const path = state.cwd === '~' ? '/home' : `/home/${state.cwd}`;
    return ok(`${esc(path)}<br>`);
}

// ── whoami ────────────────────────────────────────────────────────────────────
function whoami(args, state) {
    const aboutLines = CONTENT.home.about.split('\n').map(l => esc(l)).join('<br>');
    return ok(
        `<br>` +
        `<span class="out-green out-bold">Luc I\u00f1aki Palacios</span><br>` +
        `<span class="out-dim">\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500</span><br>` +
        `<br>${aboutLines}<br>` +
        `<br><span class="out-dim">\u201cBlockchain is now. AI is now. What will they produce together?\u201d</span><br>` +
        `<br>`
    );
}

// ── help ──────────────────────────────────────────────────────────────────────
function help(args, state) {
    const cmds = [
        ['ls',                  'list contents of current directory'],
        ['cd <dir>',            'navigate into a directory'],
        ['cd <n>',              'shortcut: go to numbered entry (projects, hobbies)'],
        ['cd ..',               'go up one level'],
        ['pwd',                 'print current path'],
        ['whoami',              'display photo, bio, and tagline'],
        ['clear',               'clear terminal output'],
        ['wget cv',             'download CV (PDF)'],
        ['open linkedin',       'open LinkedIn profile in new tab'],
        ['open instagram',      'open Instagram in new tab'],
        ['man <command>',       'show detailed help for a command'],
        ['help',                'show this help message'],
    ];
    let html = `<br>`;
    for (const [cmd, desc] of cmds) {
        html += `  <span class="out-cyan">${esc(cmd.padEnd(24))}</span><span class="out-dim">${esc(desc)}</span><br>`;
    }
    html += `<br>`;
    return ok(html);
}

// ── clear ─────────────────────────────────────────────────────────────────────
function clear(args, state) {
    return ok('', { clear: true });
}

// ── wget ──────────────────────────────────────────────────────────────────────
function wget(args, state) {
    if ((args[0] || '').toLowerCase() !== 'cv') {
        return ok(`<span class="out-red">wget: unknown target &lsquo;${esc(args[0] || '')}&rsquo;. Try: wget cv</span><br>`);
    }
    return ok(
        `Connecting to portfolio... <span class="out-green">200 OK</span><br>` +
        `Saving to: <span class="out-green">InakiCV.pdf</span><br>` +
        `<span class="out-dim">Download complete.</span><br>`,
        { download: 'InakiCV.pdf' }
    );
}

// ── open ──────────────────────────────────────────────────────────────────────
function open(args, state) {
    const target = (args[0] || '').toLowerCase();
    const urls   = {
        linkedin:  'https://www.linkedin.com/in/lucpalacios/',
        instagram: 'https://www.instagram.com/inaki.fpv/',
    };
    if (!urls[target]) {
        return ok(`<span class="out-red">open: unknown target &lsquo;${esc(target)}&rsquo;. Try: open linkedin | open instagram</span><br>`);
    }
    return ok(
        `Opening <span class="out-blue">${esc(target)}</span>...<br>`,
        { openUrl: urls[target] }
    );
}

// ── man ───────────────────────────────────────────────────────────────────────
function man(args, state) {
    const cmd   = (args[0] || '').toLowerCase();
    const pages = {
        ls:      `<span class="out-cyan out-bold">LS(1)</span><br><br>  List contents of the current directory.<br><br>  <span class="out-bold">USAGE</span><br>    ls<br><br>  <span class="out-bold">STRUCTURE</span><br>    ~/                  root<br>    ~/resume/           education &middot; experience &middot; skills<br>    ~/projects/         numbered project entries<br>    ~/hobbies/          numbered hobby entries<br>`,
        cd:      `<span class="out-cyan out-bold">CD(1)</span><br><br>  Navigate the directory tree.<br><br>  <span class="out-bold">USAGE</span><br>    cd &lt;dir&gt;     navigate to directory<br>    cd &lt;n&gt;      shortcut: go to numbered entry<br>    cd ..        go up one level<br>    cd ~         return to root<br>`,
        pwd:     `<span class="out-cyan out-bold">PWD(1)</span><br><br>  Print the current working path.<br><br>  <span class="out-bold">USAGE</span><br>    pwd<br>`,
        whoami:  `<span class="out-cyan out-bold">WHOAMI(1)</span><br><br>  Display ASCII portrait alongside bio and tagline.<br><br>  <span class="out-bold">USAGE</span><br>    whoami<br>`,
        help:    `<span class="out-cyan out-bold">HELP(1)</span><br><br>  List all available commands with descriptions.<br><br>  <span class="out-bold">USAGE</span><br>    help<br>`,
        clear:   `<span class="out-cyan out-bold">CLEAR(1)</span><br><br>  Clear all terminal output.<br><br>  <span class="out-bold">USAGE</span><br>    clear<br>`,
        wget:    `<span class="out-cyan out-bold">WGET(1)</span><br><br>  Download a file from the portfolio.<br><br>  <span class="out-bold">USAGE</span><br>    wget cv    download InakiCV.pdf<br>`,
        open:    `<span class="out-cyan out-bold">OPEN(1)</span><br><br>  Open an external link in a new tab.<br><br>  <span class="out-bold">USAGE</span><br>    open linkedin<br>    open instagram<br>`,
        man:     `<span class="out-cyan out-bold">MAN(1)</span><br><br>  Display manual page for a command.<br><br>  <span class="out-bold">USAGE</span><br>    man &lt;command&gt;<br>`,
    };
    if (!cmd)        return ok(`<span class="out-red">What manual page do you want?</span><br>`);
    if (!pages[cmd]) return ok(`<span class="out-red">No manual entry for ${esc(cmd)}</span><br>`);
    return ok(`<br>${pages[cmd]}<br>`);
}

// ── Section renderers ─────────────────────────────────────────────────────────

function renderSubsection(section, slug) {
    if (section === 'resume') {
        if (slug === 'education')  return renderEducation();
        if (slug === 'experience') return renderExperience();
        if (slug === 'skills')     return renderSkills();
    }
    if (section === 'projects') {
        const idx = parseInt(slug.split('-')[0], 10) - 1;
        if (idx >= 0 && idx < CONTENT.projects.length) return renderProject(CONTENT.projects[idx]);
    }
    if (section === 'hobbies') {
        const idx = parseInt(slug.split('-')[0], 10) - 1;
        if (idx >= 0 && idx < CONTENT.hobbies.length) return renderHobby(CONTENT.hobbies[idx]);
    }
    return `<span class="out-red">error: cannot render ${esc(section)}/${esc(slug)}</span><br>`;
}

function renderEducation() {
    let html = `<br>`;
    for (const edu of CONTENT.resume.education) {
        html += `  <span class="out-bold">${esc(edu.school)}</span><br>`;
        html += `  <span class="out-dim">${esc(edu.degree)}</span><br>`;
        html += `  <span class="out-dim">${esc(edu.period)}</span>`;
        if (edu.gpa) html += `&nbsp;&nbsp;<span class="out-green">GPA ${esc(edu.gpa)}</span>`;
        html += `<br>`;
        if (edu.details && edu.details.length > 0) {
            html += `<br>`;
            for (const d of edu.details) {
                const isGrad  = d.startsWith('[grad]');
                const text    = isGrad ? d.slice(6).trim() : d;
                const bullet  = isGrad
                    ? `<span class="out-green">\u25c6</span>`
                    : `<span class="out-dim">\u00b7</span>`;
                const dashIdx = text.indexOf(' \u2014 ');
                if (dashIdx !== -1) {
                    const name   = text.slice(0, dashIdx);
                    const topics = text.slice(dashIdx + 3);
                    html += `    ${bullet} ${esc(name)}&nbsp;&nbsp;<span class="out-dim">${esc(topics)}</span><br>`;
                } else {
                    html += `    ${bullet} ${esc(text)}<br>`;
                }
            }
        }
        html += `<br>`;
    }
    return html;
}

function renderExperience() {
    let html = `<br>`;
    for (const exp of CONTENT.resume.experience) {
        html += `  <span class="out-bold">${esc(exp.role)}</span><br>`;
        html += `  <span class="out-dim">${esc(exp.period)}</span><br>`;
        for (const d of exp.details) {
            html += `    <span class="out-dim">\u00b7 ${esc(d)}</span><br>`;
        }
        html += `<br>`;
    }
    return html;
}

function renderSkills() {
    const { skills, languages, additional } = CONTENT.resume;
    let html = `<br>`;

    html += sectionHeader('SKILLS');
    html += `  ${skills.map(s => `<span class="out-green">${esc(s)}</span>`).join(' \u00b7 ')}<br><br>`;

    html += sectionHeader('LANGUAGES');
    html += `  ${languages.map(l => `<span>${esc(l)}</span>`).join(' \u00b7 ')}<br><br>`;

    html += sectionHeader('ADDITIONAL');
    for (const a of additional) {
        html += `  <span class="out-dim">\u00b7 ${esc(a)}</span><br>`;
    }
    html += `<br>`;
    return html;
}

function renderProject(p) {
    const tags = p.tags.map(t => `<span class="out-dim">[${esc(t)}]</span>`).join(' ');
    let html = `<br>`;
    html += `<span class="out-cyan out-bold">${esc(p.name)}</span><br>`;
    html += `<span class="out-dim">${'\u2500'.repeat(p.name.length)}</span><br>`;
    html += `${tags}<br><br>`;
    html += `${esc(p.description)}<br>`;
    if (p.link) {
        html += `<br><span class="out-blue clickable" data-url="${esc(p.link)}">${esc(p.linkText || p.link)} \u2197</span><br>`;
    }
    html += `<br>`;
    return html;
}

function renderHobby(h) {
    let html = `<br>`;
    html += `<span class="out-cyan out-bold">${esc(h.name)}</span><br>`;
    html += `<span class="out-dim">${'\u2500'.repeat(h.name.length)}</span><br>`;
    html += `<br>${esc(h.description)}<br>`;
    if (h.link) {
        html += `<br><span class="out-blue clickable" data-url="${esc(h.link)}">${esc(h.linkText)} \u2197</span><br>`;
    }
    html += `<br>`;
    return html;
}

function renderContact() {
    const c = CONTENT.contact;
    return (
        `<br>` +
        `<span class="out-dim">${esc(c.note)}</span><br><br>` +
        `  <span class="out-cyan">Location   </span> ${esc(c.location)}<br>` +
        `  <span class="out-cyan">Email      </span> <span class="out-blue clickable" data-url="mailto:${esc(c.email)}">${esc(c.email)}</span><br>` +
        `  <span class="out-cyan">LinkedIn   </span> <span class="out-blue clickable" data-url="${esc(c.linkedin)}">lucpalacios \u2197</span><br>` +
        `  <span class="out-cyan">Instagram  </span> <span class="out-blue clickable" data-url="${esc(c.instagram)}">@inaki.fpv \u2197</span><br>` +
        `<br>` +
        `  <span class="out-dim">Type </span><span class="out-cyan">wget cv</span><span class="out-dim"> to download my CV.</span><br>` +
        `<br>`
    );
}

function sectionHeader(label) {
    const bar = '\u2500'.repeat(Math.max(0, 48 - label.length - 4));
    return `<span class="out-cyan out-bold">\u2500\u2500 ${label} ${bar}</span><br><br>`;
}

// ── Tab completion export (used by terminal.js) ───────────────────────────────
export function getCompletions(state) {
    const parts = state.cwd === '~' ? [] : state.cwd.split('/');
    if (parts.length === 0) return TOP_SECTIONS;
    if (parts.length === 1) return getSubsections(parts[0]) ?? [];
    return [];
}

// ── Dispatcher ────────────────────────────────────────────────────────────────
export function executeCommand(rawInput, state) {
    const parts = rawInput.trim().split(/\s+/);
    const cmd   = parts[0].toLowerCase();
    const args  = parts.slice(1);

    const dispatch = { ls, cd, pwd, whoami, help, clear, wget, open, man };

    if (!cmd) return ok('');
    if (dispatch[cmd]) return dispatch[cmd](args, state);

    return ok(`<span class="out-red">command not found: ${esc(cmd)}</span><br>`);
}
