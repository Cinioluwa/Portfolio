/* =============================================================
   THE BOARD: Covenant Adeogo's portfolio as a circuit board
   Projects are chips, skills are components, the timeline is a
   data bus, and the tracer orb lights whatever you explore.
   Vanilla Three.js r170, no build step.
   ============================================================= */
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DATASHEETS } from './datasheets.js';

/* ─────────────────────────────────────────────
   0. CONTENT (mirrors the main site)
───────────────────────────────────────────── */
const BASE = window.BOARD_BASE || '../';
const PHOTO = window.BOARD_PHOTO || BASE + 'images/user.jpg';
const DL = window.BOARD_NO_DOWNLOAD ? '' : ' download';
const LINKS = {
  resume: BASE + 'Resume.pdf',
  mail: 'mailto:adeogocovenant@gmail.com',
  github: 'https://github.com/Cinioluwa',
  linkedin: 'https://linkedin.com/in/covenant-a-b87988260/',
  x: 'https://x.com/c_inioluwa',
};
const PROJECTS = [
  { id: 'echo', ref: 'U1', num: '01 / Founding Engineer', name: 'Echo Backend', org: 'Civic Tech', href: 'https://echo-ng.com',
    blurb: 'Students complain and nothing moves. I co-founded Echo out of the Hult Prize and wrote the backend from the first commit. The calls that mattered: hard data isolation per institution, four roles from student to super admin, and a cache that clears by organization so feeds stay current.',
    stack: 'Node.js · PostgreSQL · Redis · Socket.IO' },
  { id: 'flight', ref: 'U2', num: '02 / IoT & Hardware', name: 'Flight Computer', org: 'Hardware', href: '',
    blurb: "Pilots shouldn't guess density altitude on takeoff. An ESP32 rig reads temperature, pressure and humidity where the wheels roll, turns them into density altitude and ends the screen with one word: SAFE or not.",
    stack: 'C++ · ESP32 · Sensors' },
  { id: 'gemjudge', ref: 'U3', num: '03 / AI Automation', name: 'GemJudge', org: 'Ascension Cup', href: 'https://github.com/Cinioluwa/GemJudge',
    blurb: 'Judging a coding contest by hand took two days. I made every submission face the same tests, timings and output snapshots, so code that passes tests with broken logic still loses points. Two days became about two hours.',
    stack: 'Python · Pytest · Gemini API' },
  { id: 'bookrec', ref: 'U4', num: '04 / ML Embeddings', name: 'Semantic Book Rec', org: 'AI / ML', href: 'https://github.com/Cinioluwa/semantic-book-recommender',
    blurb: 'Keyword search fails when two books share no words. Titles alone are too short to carry meaning, so I embed title and description together and rank by vector distance.',
    stack: 'Python · Flask · Sentence-Transformers' },
  { id: 'orangecart', ref: 'U6', num: '05 / Desktop App', name: 'Orange Cart', org: 'E-Commerce', href: 'https://github.com/Cinioluwa/orange-cart',
    blurb: 'A friend built his shop in Python, so I built mine in Java. Products load from MySQL through a connection pool, and every slow operation runs off the UI thread so the app never freezes.',
    stack: 'Java · JavaFX · MySQL' },
  { id: 'tripledots', ref: 'U7', num: '06 / Web Frontend', name: 'Tripledots', org: 'Website Lead', href: 'https://tripledots-website.vercel.app/',
    blurb: 'Seven or eight developers, one company site. I split it into workstreams, set up the branch and review flow, and merged everything into one production build, Figma to live.',
    stack: 'HTML · CSS · JavaScript · Figma' },
];
const DOMAIN = [
  { id: 'd-backend', idx: '01', name: 'Backend', tools: 'Node.js · Python · Java · REST · GraphQL', used: ['echo', 'bookrec', 'orangecart'] },
  { id: 'd-infra', idx: '02', name: 'Infra', tools: 'Docker · CI/CD · Linux · Deployment · Provisioning', used: ['echo', 'gemjudge'] },
  { id: 'd-ai', idx: '03', name: 'AI', tools: 'Gemini · Embeddings · Automation pipelines · LLM integration', used: ['gemjudge', 'bookrec', 'echo'] },
  { id: 'd-hardware', idx: '04', name: 'Hardware', tools: 'ESP32 · IoT · Sensor networks · Proteus · Embedded', used: ['flight'] },
  { id: 'd-frontend', idx: '05', name: 'Frontend', tools: 'When nobody else will', used: ['tripledots'] },
];
/* what = the short line silkscreened under the chip, role = the longer one in the panel */
const TIMELINE = [
  { id: 't-pion', year: '2023', code: 'PION', what: 'Web Developer', org: 'Pion', period: '2023' },
  { id: 't-gdg', year: '2023', code: 'GDG', what: 'Member → Backend Lead', org: 'GDG on Campus CU', role: 'Member, now backend track lead', period: 'Sep 2023 to now',
    text: 'Member of Google Developer Groups on Campus at Covenant University since September 2023. For the 2026/27 session I lead the backend track: planning and teaching the sessions, starting with a kickoff and a week on HTTP and REST.' },
  { id: 't-hsl', year: '2024', code: 'HSL', what: 'Incubator Resident', org: 'Hebron Startup Lab', period: 'Jun 2024 to now', text: 'Incubator resident at Hebron Startup Lab since June 2024.' },
  { id: 't-div', year: '2024', code: 'DIV', what: 'Advisory Division Lead', org: 'Divergence', period: 'Dec 2024 to Jun 2025', text: 'Led ideation and strategy for Digital Dreamscapes, a university tech initiative.' },
  { id: 't-td', year: '2025', code: 'TDOTS', what: 'Software Eng Intern', org: 'Tripledots Technologies', period: 'Jul to Sep 2025', see: 'tripledots',
    text: 'SIWES internship. Led a team of 7 to 8 developers through the company website redesign and built a JavaFX e-commerce app.' },
  { id: 't-echo', year: '2025', code: 'ECHO', what: 'Founding Backend Engineer', org: 'Echo', role: 'Co-founder, founding backend engineer', period: 'Oct 2025 to now', see: 'echo',
    text: 'Designed and built the backend from scratch: architecture, database schema, realtime, CI/CD.' },
  { id: 't-nnpc', year: '2026', code: 'NNPC', what: 'App Developer Intern', org: 'NNPC Limited', role: 'Application Developer (Intern)', period: 'Mar to Aug 2026',
    text: 'On site in Abuja. Tech lead on Forge, an internal portal that shows what is deployed where. Made Unknown and Delegated real states so platforms that cannot be probed never show a fake green, and stopped a migration that would have dropped core production tables.' },
  { id: 't-rekodi', year: '2026', code: 'REKODI', what: 'Backend Engineer Intern', org: 'Rekodi', role: 'Backend engineer intern, intern cohort lead', period: 'Apr 2026 to now',
    text: 'Remote. Backend on a high-concurrency streaming and media app, and the lead among the intern cohort. Patched 9 access-control issues in a multi-tenancy audit, removed N+1 queries to bring core API responses under 50 ms, rebuilt a broken migration chain to get CI/CD green again, and introduced stacked PRs to the team.' },
];
const TX = (i) => -52 + i * (104 / TIMELINE.length);
const PERSON = {
  quote: 'tl;dr: I just want to build cool stuff that actually works.',
  text: "I'm a developer who would rather ship a rough prototype on Thursday than talk about a polished one on Monday. Code is cheap now. What I'm proud of is the calls: a migration I refused to merge, a status I refused to fake, a tenant boundary I didn't trust until I tested it. I work across backend, hardware and ML, because the bugs that matter live where those parts meet.",
};
const SECTIONS = {
  overview: { box: [[-64, 64, -42, 42, 2], [-40, 40, -38, -31, 9.5]], polar: 0.74, line: 'Reviewing this board. Everything is wired to something. I checked.' },
  work: { box: [[-37, 37, -30.5, 23.5, 3]], mbox: [[-17, 17, -26, 20, 3]], polar: 0.62, line: 'The Work. Each chip is a call he made, not a stack he used. Approved.' },
  domain: { box: [[37.5, 63, -27.5, 22.5, 2]], polar: 0.58, hBias: 0.6, line: 'The Domain. nit: long list. Every tool here has been to production, so I will allow it.' },
  timeline: { box: [[-63, 60, 17.5, 41.5, 2]], dolly: [[[-63, -19, 17.5, 41.5, 2]], [[19, 60, 17.5, 41.5, 2]]], mdolly: [[[-59, -33, 18, 41.5, 2]], [[33, 59, 18, 41.5, 2]]], polar: 0.6, vBias: -1, line: 'The Timeline. Merged, in order, since 2023. No force-pushes.' },
  person: { line: 'The Reveal. LGTM. Ship it.' },
};
const GLYPHS = {"upm":2000,"asc":1968,"glyphs":{"C":{"a":980,"o":"M495 -20L495 -20Q269 -20 174 73Q78 166 73 382L73 382Q72 465 71 574Q70 683 70 801Q70 918 71 1028Q72 1137 73 1222L73 1222Q76 1405 176 1513Q275 1620 495 1620L495 1620Q711 1620 808 1528Q905 1435 911 1220L911 1220Q912 1187 912 1149Q912 1110 911 1072Q910 1033 909 1000L909 1000L609 1000Q610 1037 611 1088Q612 1138 612 1189Q612 1239 611 1276L611 1276Q610 1324 580 1350Q549 1376 495 1376L495 1376Q438 1376 407 1350Q375 1324 373 1276L373 1276Q369 1171 368 1049Q366 927 366 800Q366 673 368 552Q369 430 373 326L373 326Q375 277 407 251Q438 224 495 224L495 224Q554 224 586 251Q618 277 619 326L619 326Q620 362 621 413Q621 463 621 514Q620 564 619 600L619 600L919 600Q921 552 921 491Q921 430 919 382L919 382Q913 166 815 73Q716 -20 495 -20Z"},"O":{"a":993,"o":"M496 -20L496 -20Q276 -20 178 73Q79 166 74 382L74 382Q72 480 71 586Q70 692 70 801Q70 910 71 1016Q72 1122 74 1220L74 1220Q79 1435 178 1528Q276 1620 496 1620L496 1620Q717 1620 813 1528Q909 1435 916 1220L916 1220Q920 1120 922 1014Q924 908 924 800Q924 691 922 586Q920 480 916 382L916 382Q909 166 813 73Q717 -20 496 -20ZM496 224L496 224Q555 224 585 251Q615 277 616 326L616 326Q621 428 623 550Q625 672 625 801Q625 930 623 1052Q621 1174 616 1276L616 1276Q615 1324 584 1350Q553 1376 496 1376L496 1376Q439 1376 408 1350Q376 1324 374 1276L374 1276Q370 1174 368 1052Q365 930 365 801Q365 672 368 550Q370 428 374 326L374 326Q376 277 408 251Q439 224 496 224Z"},"V":{"a":988,"o":"M736 0L252 0L20 1600L330 1600L448 798L466 264L522 264L540 798L658 1600L968 1600L736 0Z"},"E":{"a":816,"o":"M772 0L80 0L80 1600L772 1600L772 1336L380 1336L380 946L752 946L752 682L380 682L380 264L772 264L772 0Z"},"N":{"a":1086,"o":"M370 0L80 0L80 1600L514 1600L634 1090L744 264L796 264L740 914L716 1600L1006 1600L1006 0L550 0L430 524L348 1338L292 1338L344 614L370 0Z"},"A":{"a":956,"o":"M328 0L20 0L242 1600L714 1600L936 0L628 0L594 334L362 334L328 0ZM426 952L390 598L566 598L530 952L506 1336L450 1336L426 952Z"},"T":{"a":838,"o":"M569 0L269 0L269 1336L12 1336L12 1600L826 1600L826 1336L569 1336L569 0Z"},"D":{"a":990,"o":"M486 0L80 0L80 1600L486 1600Q711 1600 812 1505Q912 1409 916 1190L916 1190Q919 1051 920 926Q921 801 920 676Q919 551 916 412L916 412Q912 192 812 96Q711 0 486 0L486 0ZM380 1336L380 264L486 264Q549 264 582 293Q615 322 616 376L616 376Q619 483 621 589Q622 695 622 801Q622 907 621 1014Q619 1120 616 1226L616 1226Q615 1279 582 1308Q549 1336 486 1336L486 1336L380 1336Z"},"G":{"a":986,"o":"M498 -20L498 -20Q347 -20 256 21Q165 61 123 150Q81 238 76 382L76 382Q73 466 72 574Q70 681 70 795Q70 909 72 1015Q73 1121 76 1202L76 1202Q82 1354 126 1446Q169 1538 260 1579Q350 1620 498 1620L498 1620Q708 1620 805 1528Q901 1435 914 1220L914 1220Q917 1174 917 1111Q917 1047 914 1000L914 1000L614 1000Q617 1056 617 1139Q617 1221 614 1276L614 1276Q611 1324 581 1350Q551 1376 498 1376L498 1376Q440 1376 410 1350Q379 1324 376 1276L376 1276Q370 1171 367 1050Q364 928 364 801Q364 674 367 553Q370 431 376 326L376 326Q379 277 410 251Q440 224 498 224L498 224Q555 224 590 251Q624 277 628 326L628 326Q630 349 631 387Q631 424 631 462Q630 499 628 522L628 522L518 522L518 782L920 782Q925 691 924 583Q923 474 918 382L918 382Q908 166 811 73Q713 -20 498 -20Z"}}};

/* ─────────────────────────────────────────────
   1. UTILITIES
───────────────────────────────────────────── */
const $ = (s) => document.querySelector(s);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
let seed = 1337;
const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const rr = (a, b) => a + (b - a) * rnd();
const TOUCH = matchMedia('(pointer: coarse)').matches;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL = TOUCH || Math.min(screen.width, screen.height) < 700;
const narrow = () => innerWidth <= 900;
const Y = new THREE.Vector3(0, 1, 0);
const setLoad = (f, msg) => { $('#lbar').style.width = (f * 100).toFixed(0) + '%'; if (msg) $('#lmsg').textContent = msg; };
const tick = () => new Promise((r) => setTimeout(r, 0));

/* ─────────────────────────────────────────────
   2. RENDERER, SCENE, LIGHT
───────────────────────────────────────────── */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('#fallback').classList.add('on'); $('#load').classList.add('done');
  throw e;
}
const DPR = Math.min(devicePixelRatio || 1, SMALL ? 1.6 : 1.75);
renderer.setPixelRatio(DPR);
renderer.setSize(innerWidth, innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
scene.background = new THREE.Color('#050505');
scene.fog = new THREE.Fog('#050505', 190, 420);
if (innerWidth <= 900) { scene.fog.near = 280; scene.fog.far = 620; }
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.5, 900);
{
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;
}
const hemi = new THREE.HemisphereLight('#ece5d8', '#060606', 0.42);
const key = new THREE.DirectionalLight('#fff0dc', 1.55);
key.position.set(-42, 95, -38);
key.castShadow = true;
key.shadow.mapSize.set(SMALL ? 1024 : 2048, SMALL ? 1024 : 2048);
Object.assign(key.shadow.camera, { left: -78, right: 78, top: 58, bottom: -58, near: 30, far: 230 });
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.05;
const fill = new THREE.DirectionalLight('#a8bddf', 0.32);
fill.position.set(70, 50, 95);
scene.add(hemi, key, fill);

let composer = null, bloom = null;
if (!SMALL) {
  const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(DPR);
  composer.setSize(innerWidth, innerHeight);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.55, 0.45, 1.55);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
}

/* ─────────────────────────────────────────────
   3. MATERIALS + CANVAS HELPERS
───────────────────────────────────────────── */
const M = {
  edge: new THREE.MeshStandardMaterial({ color: '#2f2a1c', roughness: 0.85 }),
  copper: new THREE.MeshStandardMaterial({ color: '#6b4a2b', metalness: 0.8, roughness: 0.36, emissive: '#ffae5a', emissiveIntensity: 0 }),
  gold: new THREE.MeshStandardMaterial({ color: '#d5ae63', metalness: 1, roughness: 0.38 }),
  tin: new THREE.MeshStandardMaterial({ color: '#c9c8c3', metalness: 1, roughness: 0.4 }),
  goldMatte: new THREE.MeshStandardMaterial({ color: '#c9a35c', metalness: 0.85, roughness: 0.58 }),
  epoxy: new THREE.MeshStandardMaterial({ color: '#151515', roughness: 0.62 }),
  plastic: new THREE.MeshStandardMaterial({ color: '#101010', roughness: 0.48 }),
  black: new THREE.MeshBasicMaterial({ color: '#000000' }),
  letter: new THREE.MeshStandardMaterial({ color: '#f2ece0', roughness: 0.48, metalness: 0.05 }),
  metal: new THREE.MeshStandardMaterial({ color: '#bdbdb7', metalness: 1, roughness: 0.34 }),
};
const SILK = '#ece6d8', ETCH = '#9d988e', FONT = {
  mono: '"JetBrains Mono", "Courier New", monospace',
  disp: '"Big Shoulders Display", "Arial Narrow", sans-serif',
  serif: '"Fraunces", Georgia, serif',
};
const fontStr = (kind, px) => (kind === 'disp' ? '900 ' : kind === 'serif' ? 'italic 300 ' : '400 ') + px + 'px ' + FONT[kind];
function cnv(w, h) { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); return [c, c.getContext('2d')]; }
function toTex(c, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t; }
function wrapLines(g, text, maxPx) {
  const words = text.split(' '), out = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxPx && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line);
  return out;
}
function grain(g, w, h, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,255,255,${(rnd() * a).toFixed(3)})`; g.fillRect(rnd() * w, rnd() * h, 1, 1); } }
function spaced(g, px, em) { if ('letterSpacing' in g) g.letterSpacing = (em * px).toFixed(1) + 'px'; }

/* silkscreen decal: crisp text plane lying on the board */
const silk = new THREE.Group();
scene.add(silk);
function label(text, x, z, o = {}) {
  const kind = o.font || 'mono', size = o.size || 0.8;
  let ppu = o.ppu || (size >= 2 ? 44 : 70);
  const px = size * ppu;
  const [, m] = cnv(4, 4); m.font = fontStr(kind, px); spaced(m, px, o.track || 0);
  if (!o.maxW && m.measureText(text).width > 3900) { ppu *= 3900 / m.measureText(text).width; return label(text, x, z, Object.assign({}, o, { ppu })); }
  const lines = o.maxW ? wrapLines(m, text, o.maxW * ppu) : [text];
  const lh = px * (o.lh || 1.3);
  const pad = Math.ceil(px * 0.3);
  let w = 0; for (const l of lines) w = Math.max(w, m.measureText(l).width);
  const [c, g] = cnv(w + pad * 2, lh * lines.length + pad * 2);
  g.font = fontStr(kind, px); spaced(g, px, o.track || 0);
  g.fillStyle = o.color || SILK; g.textBaseline = 'middle';
  lines.forEach((l, i) => {
    const lw = g.measureText(l).width;
    const lx = o.align === 'center' ? (c.width - lw) / 2 : o.align === 'right' ? c.width - pad - lw : pad;
    g.fillText(l, lx, pad + lh * (i + 0.5));
  });
  const W = c.width / ppu, H = c.height / ppu;
  const mat = new THREE.MeshStandardMaterial({ map: toTex(c), transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  if (o.glow) { mat.emissive = new THREE.Color(o.color || SILK); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0; }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
  mesh.rotation.x = -Math.PI / 2;
  const ax = o.align === 'center' ? 0 : o.align === 'right' ? -W / 2 + pad / ppu : W / 2 - pad / ppu;
  const az = o.valign === 'top' ? H / 2 - pad / ppu : o.valign === 'bottom' ? -H / 2 + pad / ppu : 0;
  mesh.position.set(x + ax, o.y ?? 0.03, z + az);
  mesh.renderOrder = 2;
  (o.parent || silk).add(mesh);
  return mesh;
}

/* ─────────────────────────────────────────────
   4. THE BOARD
───────────────────────────────────────────── */
const BW = 128, BD = 84, BT = 1.1;
const B_PPU = SMALL ? 14 : 22;
const [bc, bg] = cnv(BW * B_PPU, BD * B_PPU);
const BX = (x) => (x + BW / 2) * B_PPU, BZ = (z) => (z + BD / 2) * B_PPU;
const silkJobs = [];  // drawn into the board texture after parts are placed
const VIAS = [], PASSIVES = [];
function silkRect(x, z, w, d, o = {}) { silkJobs.push(() => {
  bg.save(); bg.strokeStyle = o.color || 'rgba(236,230,216,0.85)'; bg.lineWidth = (o.lw || 0.14) * B_PPU;
  if (o.dash) bg.setLineDash([0.6 * B_PPU, 0.45 * B_PPU]);
  if (o.corners) {
    const L = o.corners * B_PPU, X0 = BX(x - w / 2), Z0 = BZ(z - d / 2), X1 = BX(x + w / 2), Z1 = BZ(z + d / 2);
    bg.beginPath();
    for (const [cx, cz, sx, sz] of [[X0, Z0, 1, 1], [X1, Z0, -1, 1], [X0, Z1, 1, -1], [X1, Z1, -1, -1]]) { bg.moveTo(cx + sx * L, cz); bg.lineTo(cx, cz); bg.lineTo(cx, cz + sz * L); }
    bg.stroke();
  } else bg.strokeRect(BX(x - w / 2), BZ(z - d / 2), w * B_PPU, d * B_PPU);
  if (o.pin1) { bg.fillStyle = bg.strokeStyle; bg.beginPath(); bg.arc(BX(x - w / 2 - 0.6), BZ(z - d / 2 - 0.6), 0.28 * B_PPU, 0, Math.PI * 2); bg.fill(); }
  bg.restore();
}); }
function silkTxt(t, x, z, size = 0.55, align = 'left', color = 'rgba(236,230,216,0.8)') { silkJobs.push(() => {
  bg.save(); bg.font = fontStr('mono', size * B_PPU); bg.fillStyle = color; bg.textAlign = align; bg.textBaseline = 'middle'; bg.fillText(t, BX(x), BZ(z)); bg.restore();
}); }
function paintBoard() {
  bg.fillStyle = '#0c0e0c'; bg.fillRect(0, 0, bc.width, bc.height);
  // faint ground-pour hatch in the margins, like copper under the mask
  bg.save(); bg.strokeStyle = 'rgba(120,110,80,0.05)'; bg.lineWidth = 1;
  for (let i = -bc.height; i < bc.width; i += 0.9 * B_PPU) { bg.beginPath(); bg.moveTo(i, 0); bg.lineTo(i + bc.height, bc.height); bg.stroke(); }
  bg.restore();
  bg.fillStyle = '#0c0e0c';
  bg.fillRect(BX(-60), BZ(-37), 120 * B_PPU, 76 * B_PPU);
  grain(bg, bc.width, bc.height, SMALL ? 40000 : 120000, 0.035);
  bg.strokeStyle = 'rgba(236,230,216,0.5)'; bg.lineWidth = 0.12 * B_PPU;
  bg.strokeRect(BX(-62.5), BZ(-40.5), 125 * B_PPU, 81 * B_PPU);
  for (const job of silkJobs) job();
}
const boardMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.56, clearcoat: 0.4, clearcoatRoughness: 0.3 });
const boardMesh = new THREE.Mesh(new THREE.BoxGeometry(BW, BT, BD), [M.edge, M.edge, boardMat, M.edge, M.edge, M.edge]);
boardMesh.position.y = -BT / 2;
boardMesh.receiveShadow = true;
scene.add(boardMesh);
{ // underside glow line so the board floats in the dark
  const under = new THREE.Mesh(new THREE.PlaneGeometry(BW + 40, BD + 40), new THREE.MeshBasicMaterial({ color: '#000000' }));
  under.rotation.x = -Math.PI / 2; under.position.y = -6; scene.add(under);
}

/* ─────────────────────────────────────────────
   5. PART BUILDERS
───────────────────────────────────────────── */
const ITEMS = new Map(), PICK = [];
function register(id, obj, info) {
  obj.traverse((o) => { o.userData.id = id; });
  PICK.push(obj);
  ITEMS.set(id, Object.assign({ id, obj, baseY: obj.position.y, lift: 0, nets: [], glow: 0 }, info));
}
function body(w, h, d, topMat, sideMat = M.epoxy) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function topTex(w, d, draw, o = {}) {
  const ppu = o.ppu || 64;
  const [c, g] = cnv(w * ppu, d * ppu);
  g.fillStyle = o.bg || '#161616'; g.fillRect(0, 0, c.width, c.height);
  if (o.brushed) { for (let i = 0; i < c.height * 3; i++) { const v = 150 + rnd() * 70; g.fillStyle = `rgba(${v},${v},${v - 4},0.10)`; g.fillRect(0, rnd() * c.height, c.width, 1); } }
  else grain(g, c.width, c.height, c.width * c.height * 0.04, 0.05);
  g.textBaseline = 'middle';
  draw(g, c.width, c.height, ppu);
  return toTex(c);
}
function etch(g, text, x, y, px, kind = 'mono', color = ETCH, align = 'left', em = 0) {
  g.font = fontStr(kind, px); g.fillStyle = color; g.textAlign = align; spaced(g, px, em); g.fillText(text, x, y); spaced(g, px, 0);
}
function gullGeo(L = 0.9, w = 0.24, t = 0.07, h = 0.34) {
  const a = new THREE.BoxGeometry(L * 0.62, t, w);
  a.rotateZ(-Math.atan2(h - 0.04, L * 0.5)); a.translate(L * 0.26, (h + 0.04) / 2, 0);
  const b = new THREE.BoxGeometry(L * 0.46, t, w); b.translate(L * 0.73, t / 2 + 0.01, 0);
  return mergeGeometries([a, b]);
}
const GULL = gullGeo(), GULL_S = gullGeo(0.8, 0.2, 0.06, 0.28);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
function pinsAround(parent, bw, bd, counts, pitch, mat = M.tin, geo = GULL) {
  const total = (counts.n || 0) + (counts.s || 0) + (counts.e || 0) + (counts.w || 0);
  const im = new THREE.InstancedMesh(geo, mat, total);
  let k = 0;
  const side = (n, ang, ox, oz, dx, dz) => { for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * pitch; _p.set(ox + dx * off, 0, oz + dz * off); _q.setFromAxisAngle(Y, ang); _m4.compose(_p, _q, _s); im.setMatrixAt(k++, _m4); } };
  side(counts.e || 0, 0, bw / 2, 0, 0, 1);
  side(counts.w || 0, Math.PI, -bw / 2, 0, 0, 1);
  side(counts.n || 0, Math.PI / 2, 0, -bd / 2, 1, 0);
  side(counts.s || 0, -Math.PI / 2, 0, bd / 2, 1, 0);
  im.castShadow = true;
  parent.add(im);
  return im;
}
function group(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); return g; }

/* U1: Echo, the CPU at the centre, with a metal lid */
function buildCPU(p, x, z) {
  const g = group(x, z);
  const subTop = topTex(18, 18, (c, W, H, ppu) => {
    c.fillStyle = '#c9a45e';
    for (let i = 0; i < 26; i++) for (const [ax, az] of [[0.6, 0.6], [17.1, 0.6]]) c.fillRect((ax + 0.1) * ppu, (1.4 + i * 0.6) * ppu, 0.18 * ppu, 0.3 * ppu);
    c.strokeStyle = 'rgba(201,164,94,0.35)'; c.lineWidth = 2;
    for (let i = 0; i < 60; i++) { const a = rnd() * W, b = rnd() * H; c.beginPath(); c.moveTo(a, b); c.lineTo(a + (rnd() - 0.5) * 80, b); c.lineTo(a + (rnd() - 0.5) * 80, b + 40); c.stroke(); }
    c.fillStyle = 'rgba(236,230,216,0.6)'; c.beginPath(); c.moveTo(0.4 * ppu, 0.4 * ppu); c.lineTo(1.6 * ppu, 0.4 * ppu); c.lineTo(0.4 * ppu, 1.6 * ppu); c.fill();
  }, { bg: '#1c2016', ppu: 40 });
  const sub = body(18, 0.5, 18, new THREE.MeshStandardMaterial({ map: subTop, roughness: 0.5 }), new THREE.MeshStandardMaterial({ color: '#1d2117', roughness: 0.6 }));
  sub.position.y = 0.35;
  const lidTop = topTex(13, 13, (c, W, H, ppu) => {
    const ink = '#4c4b47';
    etch(c, 'ECHO', 0.9 * ppu, 3.7 * ppu, 5.6 * ppu, 'disp', ink);
    etch(c, 'BACKEND', 0.95 * ppu, 7.2 * ppu, 1.5 * ppu, 'disp', ink, 'left', 0.06);
    etch(c, 'NODE.JS · EXPRESS · POSTGRESQL · DOCKER', 0.95 * ppu, 8.9 * ppu, 0.5 * ppu, 'mono', ink);
    etch(c, '01 / FOUNDING ENGINEER', 0.95 * ppu, 9.8 * ppu, 0.5 * ppu, 'mono', ink);
    etch(c, 'CIVIC TECH · ABUJA · 2025', 0.95 * ppu, 10.7 * ppu, 0.5 * ppu, 'mono', ink);
    c.fillStyle = ink; // data matrix
    for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if (i === 0 || j === 11 || rnd() > 0.55) c.fillRect((9.4 + i * 0.22) * ppu, (8.6 + j * 0.22) * ppu, 0.2 * ppu, 0.2 * ppu);
    c.beginPath(); c.arc(1.1 * ppu, 11.9 * ppu, 0.35 * ppu, 0, Math.PI * 2); c.fill();
  }, { bg: '#b9b9b3', brushed: true, ppu: 56 });
  const lid = body(13, 0.7, 13, new THREE.MeshStandardMaterial({ map: lidTop, metalness: 1, roughness: 0.36 }), M.metal);
  lid.position.y = 0.95;
  g.add(sub, lid);
  // decoupling caps on the substrate, around the lid
  const capGeo = new THREE.BoxGeometry(0.7, 0.32, 0.38), caps = new THREE.InstancedMesh(capGeo, new THREE.MeshStandardMaterial({ color: '#a67b50', roughness: 0.5 }), 40);
  let k = 0;
  for (let i = 0; i < 10; i++) for (const [cx, cz, rot] of [[-7.6, -6.3 + i * 1.4, Math.PI / 2], [7.6, -6.3 + i * 1.4, Math.PI / 2], [-6.3 + i * 1.4, -7.6, 0], [-6.3 + i * 1.4, 7.6, 0]]) {
    _q.setFromAxisAngle(Y, rot); _m4.compose(_p.set(cx, 0.76, cz), _q, _s); caps.setMatrixAt(k++, _m4);
  }
  caps.castShadow = true; g.add(caps);
  silkRect(x, z, 19.2, 19.2, { corners: 2.2, pin1: true });
  silkTxt('U1', x - 9.6, z - 10.6, 0.7);
  register(p.id, g, { kind: 'project', data: p, focus: { d: 54 } });
  return g;
}

/* U2: Flight Computer, an ESP32 module with a metal can and PCB antenna */
function buildESP(p, x, z) {
  const g = group(x, z);
  const modTop = topTex(12, 17, (c, W, H, ppu) => {
    c.strokeStyle = '#b8924e'; c.lineWidth = 0.35 * ppu; c.lineJoin = 'miter';
    c.beginPath(); c.moveTo(1.4 * ppu, 4.3 * ppu);
    for (let i = 0; i < 6; i++) { const xx = (1.4 + i * 1.6) * ppu; c.lineTo(xx, 1.1 * ppu); c.lineTo(xx + 0.8 * ppu, 1.1 * ppu); c.lineTo(xx + 0.8 * ppu, 3.6 * ppu); c.lineTo(xx + 1.6 * ppu, 3.6 * ppu); }
    c.stroke();
    c.fillStyle = '#c9a45e';
    for (let i = 0; i < 13; i++) { c.beginPath(); c.arc(0, (5 + i * 0.92) * ppu, 0.3 * ppu, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(W, (5 + i * 0.92) * ppu, 0.3 * ppu, 0, Math.PI * 2); c.fill(); }
    etch(c, 'ANT', 0.6 * ppu, 4.6 * ppu, 0.42 * ppu, 'mono', 'rgba(236,230,216,0.6)');
  }, { bg: '#11161c', ppu: 40 });
  const mod = body(12, 0.5, 17, new THREE.MeshStandardMaterial({ map: modTop, roughness: 0.45 }), new THREE.MeshStandardMaterial({ color: '#141a20', roughness: 0.6 }));
  mod.position.y = 0.3;
  const canTop = topTex(10.4, 11.6, (c, W, H, ppu) => {
    const ink = '#55544f';
    etch(c, 'ESP32-WROOM-32E', 0.7 * ppu, 1.2 * ppu, 0.62 * ppu, 'mono', ink);
    etch(c, 'FLIGHT', 0.7 * ppu, 3.6 * ppu, 2.5 * ppu, 'disp', ink);
    etch(c, 'COMPUTER', 0.7 * ppu, 6.0 * ppu, 2.5 * ppu, 'disp', ink);
    etch(c, '02 / IOT & HARDWARE', 0.7 * ppu, 8.1 * ppu, 0.5 * ppu, 'mono', ink);
    etch(c, 'C++ · SENSOR NETWORKS', 0.7 * ppu, 8.9 * ppu, 0.5 * ppu, 'mono', ink);
    etch(c, 'FCC ID: NO-RACCOONS-01', 0.7 * ppu, 10.6 * ppu, 0.42 * ppu, 'mono', ink);
    c.strokeStyle = ink; c.lineWidth = 0.12 * ppu;
    for (let i = 1; i <= 3; i++) { c.beginPath(); c.arc(8.6 * ppu, 4.6 * ppu, i * 0.42 * ppu, -Math.PI * 0.75, -Math.PI * 0.25); c.stroke(); }
  }, { bg: '#c2c2bc', brushed: true, ppu: 56 });
  const can = body(10.4, 0.9, 11.6, new THREE.MeshStandardMaterial({ map: canTop, metalness: 1, roughness: 0.32 }), M.metal);
  can.position.set(0, 1.0, 2.2);
  g.add(mod, can);
  silkRect(x, z, 13.2, 18.2, { corners: 1.8, pin1: true });
  silkTxt('U2', x - 6.6, z - 9.8, 0.7);
  register(p.id, g, { kind: 'project', data: p, focus: { d: 44 } });
}

/* U3: GemJudge, a QFP accelerator */
function buildQFP(p, x, z) {
  const g = group(x, z);
  const t = topTex(10, 10, (c, W, H, ppu) => {
    c.strokeStyle = ETCH; c.lineWidth = 0.1 * ppu; // the gem
    c.beginPath(); c.moveTo(7.2 * ppu, 1.4 * ppu); c.lineTo(8.8 * ppu, 1.4 * ppu); c.lineTo(9.3 * ppu, 2.1 * ppu); c.lineTo(8 * ppu, 3.6 * ppu); c.lineTo(6.7 * ppu, 2.1 * ppu); c.closePath(); c.moveTo(6.7 * ppu, 2.1 * ppu); c.lineTo(9.3 * ppu, 2.1 * ppu); c.stroke();
    etch(c, 'GEMJUDGE', 0.8 * ppu, 5.4 * ppu, 2.15 * ppu, 'disp', '#cfc9bd');
    etch(c, 'AI SCORING ENGINE', 0.85 * ppu, 7.2 * ppu, 0.52 * ppu, 'mono');
    etch(c, '03 / AI AUTOMATION', 0.85 * ppu, 8.0 * ppu, 0.52 * ppu, 'mono');
    etch(c, 'PY · GEMINI · 2D>2H', 0.85 * ppu, 8.8 * ppu, 0.52 * ppu, 'mono');
    c.fillStyle = '#0b0b0b'; c.beginPath(); c.arc(1.2 * ppu, 1.2 * ppu, 0.45 * ppu, 0, Math.PI * 2); c.fill();
  }, { ppu: 64 });
  const b = body(10, 0.8, 10, new THREE.MeshStandardMaterial({ map: t, roughness: 0.58 }));
  b.position.y = 0.5;
  g.add(b);
  pinsAround(g, 10, 10, { n: 11, s: 11, e: 11, w: 11 }, 0.8);
  silkRect(x, z, 12.4, 12.4, { corners: 1.6, pin1: true });
  silkTxt('U3', x - 6.2, z - 7.1, 0.7);
  register(p.id, g, { kind: 'project', data: p, focus: { d: 38 } });
}

/* U4/U5: Semantic Book Rec, two BGA memories */
function buildBGA(p, x, z) {
  const g = group(x, z);
  ['SEMANTIC', 'BOOK REC'].forEach((word, i) => {
    const t = topTex(7, 7, (c, W, H, ppu) => {
      etch(c, word, 0.6 * ppu, 2.4 * ppu, 1.75 * ppu, 'disp', '#cfc9bd');
      etch(c, i ? '384-D VECTORS' : 'EMBEDDINGS', 0.62 * ppu, 4.0 * ppu, 0.5 * ppu, 'mono');
      etch(c, i ? 'FLASK · PY' : '04 / ML EMBED', 0.62 * ppu, 4.8 * ppu, 0.5 * ppu, 'mono');
      c.fillStyle = ETCH; c.beginPath(); c.moveTo(0.3 * ppu, 6.7 * ppu); c.lineTo(1.1 * ppu, 6.7 * ppu); c.lineTo(0.3 * ppu, 5.9 * ppu); c.fill();
    }, { ppu: 64 });
    const sub = body(7.4, 0.3, 7.4, new THREE.MeshStandardMaterial({ color: '#1b2016', roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: '#1b2016', roughness: 0.6 }));
    sub.position.set((i - 0.5) * 8.6, 0.25, 0);
    const b = body(7, 0.9, 7, new THREE.MeshStandardMaterial({ map: t, roughness: 0.58 }));
    b.position.set((i - 0.5) * 8.6, 0.85, 0);
    g.add(sub, b);
    silkRect(x + (i - 0.5) * 8.6, z, 8.4, 8.4, { corners: 1.2, pin1: true });
    silkTxt(i ? 'U5' : 'U4', x + (i - 0.5) * 8.6 - 4.2, z - 4.9, 0.7);
  });
  register(p.id, g, { kind: 'project', data: p, focus: { d: 40 } });
}

/* U6: Orange Cart, a vintage ceramic EPROM with an orange window sticker */
function buildEPROM(p, x, z) {
  const g = group(x, z);
  const t = topTex(17, 6, (c, W, H, ppu) => {
    c.fillStyle = '#9c9484'; c.beginPath(); c.arc(0, 3 * ppu, 0.7 * ppu, -Math.PI / 2, Math.PI / 2); c.fill();
    etch(c, 'C27C256-15', 1.2 * ppu, 1.0 * ppu, 0.5 * ppu, 'mono', '#5c574d');
    etch(c, '05 / DESKTOP APP', 11.5 * ppu, 5.2 * ppu, 0.48 * ppu, 'mono', '#5c574d');
  }, { bg: '#b7ae9c', ppu: 48 });
  const b = body(17, 1.1, 6, new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: '#aaa190', roughness: 0.75 }));
  b.position.y = 1.05;
  const win = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.14, 32), new THREE.MeshStandardMaterial({ color: '#1d1a16', roughness: 0.06, metalness: 0.3, transparent: true, opacity: 0.7 }));
  win.position.set(-1.6, 1.62, 0);
  const die = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 1.0), M.gold); die.position.set(-1.6, 1.58, 0);
  const st = topTex(7.2, 3.6, (c, W, H, ppu) => {
    etch(c, 'ORANGE CART', 0.45 * ppu, 1.05 * ppu, 1.25 * ppu, 'disp', '#1d0f05');
    etch(c, 'JAVA · JAVAFX · MYSQL', 0.5 * ppu, 2.15 * ppu, 0.42 * ppu, 'mono', '#3a1c08');
    etch(c, 'v1 · duel edition', 0.5 * ppu, 2.95 * ppu, 0.55 * ppu, 'serif', '#3a1c08');
  }, { bg: '#ec7a2c', ppu: 64 });
  const sticker = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.6), new THREE.MeshStandardMaterial({ map: st, roughness: 0.9 }));
  sticker.rotation.set(-Math.PI / 2, 0, -0.07); sticker.position.set(1.6, 1.625, -0.1); sticker.castShadow = true;
  const legGeo = mergeGeometries([new THREE.BoxGeometry(0.34, 0.12, 0.6).translate(0, 0.86, 0.3), new THREE.BoxGeometry(0.34, 1.5, 0.12).translate(0, 0.1, 0.62)]);
  const legs = new THREE.InstancedMesh(legGeo, M.tin, 28);
  for (let i = 0; i < 14; i++) for (const s of [1, -1]) { _q.setFromAxisAngle(Y, s > 0 ? 0 : Math.PI); _m4.compose(_p.set(-7.7 + i * 1.185, 0, s * 3), _q, _s); legs.setMatrixAt(i * 2 + (s > 0 ? 0 : 1), _m4); }
  legs.castShadow = true;
  g.add(b, win, die, sticker, legs);
  silkRect(x, z, 18.4, 8.4, { corners: 1.6, pin1: true });
  silkTxt('U6', x - 9.2, z - 4.8, 0.7);
  register(p.id, g, { kind: 'project', data: p, focus: { d: 40 } });
}

/* U7: Tripledots, an 8x8 LED matrix typing three dots */
let matrix = null;
function buildMatrix(p, x, z) {
  const g = group(x, z);
  const t = topTex(10, 10, (c, W, H, ppu) => { c.fillStyle = '#0a0a0a'; c.fillRect(0.3 * ppu, 0.3 * ppu, 9.4 * ppu, 9.4 * ppu); }, { bg: '#121212', ppu: 32 });
  const b = body(10, 1.4, 10, new THREE.MeshStandardMaterial({ map: t, roughness: 0.3 }), M.plastic);
  b.position.y = 0.8;
  const dots = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 18), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 64);
  for (let i = 0; i < 64; i++) { _m4.makeTranslation(((i % 8) - 3.5) * 1.12, 1.52, (Math.floor(i / 8) - 3.5) * 1.12); dots.setMatrixAt(i, _m4); dots.setColorAt(i, new THREE.Color('#190b04')); }
  g.add(b, dots);
  matrix = dots;
  silkRect(x, z, 11.2, 11.2, { corners: 1.4, pin1: true });
  silkTxt('U7', x - 5.6, z - 6.2, 0.7);
  register(p.id, g, { kind: 'project', data: p, focus: { d: 38 } });
}

/* SOIC chips for the domain column and the timeline */
function buildSOIC(id, kind, x, z, w, d, n, lines, info) {
  const g = group(x, z);
  const t = topTex(w, d, (c, W, H, ppu) => {
    lines.forEach(([txt, y, px, k, col]) => {
      c.font = fontStr(k || 'mono', px * ppu);
      const room = (w - 0.9) * ppu, tw = c.measureText(txt).width, f = tw > room ? room / tw : 1;
      etch(c, txt, 0.45 * ppu, y * ppu, px * ppu * f, k, col || ETCH);
    });
    c.fillStyle = '#0b0b0b'; c.beginPath(); c.arc(0.55 * ppu, (d - 0.55) * ppu, 0.25 * ppu, 0, Math.PI * 2); c.fill();
  }, { ppu: 72 });
  const b = body(w, 0.55, d, new THREE.MeshStandardMaterial({ map: t, roughness: 0.58 }));
  b.position.y = 0.36;
  g.add(b);
  pinsAround(g, w, d, { n, s: n }, w / (n + 0.6), M.tin, GULL_S);
  silkRect(x, z, w + 1.2, d + 2.4, { corners: 0.8 });
  register(id, g, Object.assign({ kind }, info));
  return g;
}

/* TFT display: the photo develops from dithered to colour */
const tft = { c: null, g: null, tex: null, dither: null, color: null, boot: 0, develop: 0, target: 0 };
function buildTFT(x, z) {
  const g = group(x, z);
  const pcbTop = topTex(14, 19.5, (c, W, H, ppu) => {
    c.fillStyle = '#c9a45e';
    for (let i = 0; i < 8; i++) { c.beginPath(); c.arc((3.2 + i * 1.08) * ppu, 18.6 * ppu, 0.32 * ppu, 0, Math.PI * 2); c.fill(); }
    etch(c, '2.4" TFT · 240x320 · SPI', 0.6 * ppu, 0.62 * ppu, 0.42 * ppu, 'mono', 'rgba(236,230,216,0.7)');
  }, { bg: '#121212', ppu: 36 });
  const pcb = body(14, 0.4, 19.5, new THREE.MeshStandardMaterial({ map: pcbTop, roughness: 0.5 }));
  pcb.position.y = 0.6;
  const glass = body(12.4, 0.36, 16.6, new THREE.MeshStandardMaterial({ color: '#070707', roughness: 0.12, metalness: 0.2 }), new THREE.MeshStandardMaterial({ color: '#0d0d0d', roughness: 0.3 }));
  glass.position.set(0, 0.98, -0.6);
  const [c, gg] = cnv(240, 320);
  gg.fillStyle = '#000'; gg.fillRect(0, 0, 240, 320);
  tft.c = c; tft.g = gg; tft.tex = toTex(c);
  tft.tex.magFilter = THREE.NearestFilter; tft.tex.minFilter = THREE.LinearFilter; tft.tex.generateMipmaps = false;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 15.2), new THREE.MeshBasicMaterial({ map: tft.tex, toneMapped: false, color: new THREE.Color(0.92, 0.92, 0.92) }));
  face.rotation.x = -Math.PI / 2; face.position.set(0, 1.17, -0.6);
  // standoff header underneath the module
  const hdr = body(9.4, 0.5, 1.2, M.plastic, M.plastic); hdr.position.set(0, 0.25, 9.0);
  g.add(pcb, glass, face, hdr);
  silkRect(x, z, 15.4, 21, { corners: 2 });
  silkTxt('DS1', x - 7.7, z - 11.3, 0.7);
  register('person', g, { kind: 'person', focus: { box: [-62, -34, -26.5, 9, 3] } });
}

/* USB-C receptacle at the board edge: the resume port */
function buildUSB(x, z) {
  const g = group(x, z);
  const rr2 = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; };
  const shape = rr2(3.4, 1.2, 0.56); shape.holes.push(rr2(2.96, 0.8, 0.38));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 3.6, bevelEnabled: false, curveSegments: 10 });
  geo.rotateY(Math.PI / 2);  // tube axis along +x
  const shell = new THREE.Mesh(geo, M.tin); shell.position.set(-1.1, 0.66, 0); shell.castShadow = true;
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.16, 2.1), M.plastic); tongue.position.set(0.9, 0.66, 0);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.1, 3.2), M.plastic); back.position.set(2.4, 0.66, 0);
  g.add(shell, tongue, back);
  register('resume', g, { kind: 'resume', focus: { d: 22 } });
}

/* 1x4 header: the link pins */
function buildHeader(x, z, ids) {
  ids.forEach(([id, text], i) => {
    const g = group(x, z + i * 2.5);
    const base = body(2.3, 1.3, 2.3, M.plastic, M.plastic); base.position.y = 0.65;
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.6, 0.6), M.gold); pin.position.y = 1.7; pin.castShadow = true;
    g.add(base, pin);
    register(id, g, { kind: 'link', text, focus: { d: 22 } });
    label(text, x + 2.2, z + i * 2.5, { size: 0.82, valign: 'middle' });
  });
  silkRect(x, z + 3.75, 3.2, 10.8, {});
  silkTxt('J1', x - 1.6, z - 2.2, 0.7);
}

/* the unpopulated footprint at the end of the timeline */
const GHOST = { mesh: null, mats: null, o: 0 };
function buildNext(x, z) {
  const g = group(x, z);
  for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const pad = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 1.3), M.gold); pad.position.set(-1.65 + i * 1.1, 0.03, s * 2.6); pad.receiveShadow = true; g.add(pad); }
  const hit = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.6, 6.6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = 0.3; g.add(hit);
  silkRect(x, z, 5.8, 7.4, { dash: true });
  const gt = topTex(4.6, 3.9, (c, W, H, ppu) => { etch(c, 'YOU?', 0.45 * ppu, 1.3 * ppu, 1.5 * ppu, 'disp', '#15130f'); etch(c, 'U_NEXT · 2027', 0.45 * ppu, 3.0 * ppu, 0.46 * ppu, 'mono', '#15130f'); }, { bg: '#f2ece0', ppu: 72 });
  const gm = [new THREE.MeshStandardMaterial({ map: gt, transparent: true, opacity: 0, roughness: 0.55 }), new THREE.MeshStandardMaterial({ color: '#d9d2c2', transparent: true, opacity: 0 })];
  GHOST.mesh = body(4.6, 0.55, 3.9, gm[0], gm[1]); GHOST.mesh.castShadow = false; GHOST.mats = gm;
  GHOST.mesh.position.y = 0.36; GHOST.mesh.visible = false; g.add(GHOST.mesh);
  register('next', g, { kind: 'next', focus: { d: 36 } });
}

/* ─────────────────────────────────────────────
   6. TRACES, VIAS, PASSIVES
───────────────────────────────────────────── */
const NETS = [];
function r45(pts, diagFirst = false) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = out[out.length - 1], [bx, bz] = pts[i];
    const dx = bx - ax, dz = bz - az, adx = Math.abs(dx), adz = Math.abs(dz);
    if (adx > 1e-6 && adz > 1e-6 && Math.abs(adx - adz) > 1e-6) {
      const d = Math.min(adx, adz);
      if (diagFirst) out.push([ax + Math.sign(dx) * d, az + Math.sign(dz) * d]);
      else if (adx > adz) out.push([ax + Math.sign(dx) * (adx - adz), az]);
      else out.push([ax, az + Math.sign(dz) * (adz - adx)]);
    }
    out.push([bx, bz]);
  }
  return out;
}
function ribbon(pts, w, y) {
  const pos = [], idx = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const [px, pz] = pts[i];
    let mx, mz, ml = 1;
    const d0 = i > 0 ? norm2(px - pts[i - 1][0], pz - pts[i - 1][1]) : null;
    const d1 = i < n - 1 ? norm2(pts[i + 1][0] - px, pts[i + 1][1] - pz) : null;
    if (d0 && d1) { const n0 = [-d0[1], d0[0]], n1 = [-d1[1], d1[0]]; const m = norm2(n0[0] + n1[0], n0[1] + n1[1]); mx = m[0]; mz = m[1]; ml = 1 / Math.max(0.3, mx * n0[0] + mz * n0[1]); }
    else { const d = d0 || d1; mx = -d[1]; mz = d[0]; }
    pos.push(px + mx * w / 2 * ml, y, pz + mz * w / 2 * ml, px - mx * w / 2 * ml, y, pz - mz * w / 2 * ml);
  }
  for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setIndex(idx);
  return g;
}
function norm2(x, z) { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
function net(owners, paths, o = {}) {
  const w = o.w || 0.36;
  const geos = paths.map((p) => ribbon(p, w, 0.03));
  const mat = M.copper.clone();
  const mesh = new THREE.Mesh(mergeGeometries(geos), mat);
  mesh.receiveShadow = true;
  scene.add(mesh);
  const N = { owners, paths: paths.map(polyInfo), mat, glow: 0, glowT: 0, speed: o.speed || 1, w };
  NETS.push(N);
  owners.forEach((id) => { const it = ITEMS.get(id); if (it) it.nets.push(N); });
  if (o.vias !== false) for (const p of paths) { const e = p[p.length - 1]; VIAS.push([e[0], e[1]]); if (o.viaStart) VIAS.push([p[0][0], p[0][1]]); }
  return N;
}
function polyInfo(p) {
  const cum = [0];
  for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return { p, cum, len: cum[cum.length - 1] };
}
function at(info, s, out) {
  const { p, cum } = info;
  let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
  const f = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
  out.x = lerp(p[i - 1][0], p[i][0], f); out.z = lerp(p[i - 1][1], p[i][1], f);
  return out;
}
function buildVias() {
  const ring = new THREE.InstancedMesh(new THREE.RingGeometry(0.2, 0.42, 16).rotateX(-Math.PI / 2), M.goldMatte, VIAS.length);
  const hole = new THREE.InstancedMesh(new THREE.CircleGeometry(0.2, 12).rotateX(-Math.PI / 2), M.black, VIAS.length);
  VIAS.forEach(([x, z], i) => { _m4.makeTranslation(x, 0.035, z); ring.setMatrixAt(i, _m4); _m4.makeTranslation(x, 0.034, z); hole.setMatrixAt(i, _m4); });
  ring.receiveShadow = true;
  scene.add(ring, hole);
}
function buildPassives() {
  const geo = mergeGeometries([
    new THREE.BoxGeometry(0.62, 0.34, 0.5).translate(0, 0.19, 0),
    new THREE.BoxGeometry(0.2, 0.36, 0.52).translate(-0.4, 0.19, 0),
    new THREE.BoxGeometry(0.2, 0.36, 0.52).translate(0.4, 0.19, 0),
  ], true);
  const mats = [new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 }), M.tin, M.tin];
  const im = new THREE.InstancedMesh(geo, mats, PASSIVES.length);
  const col = new THREE.Color();
  PASSIVES.forEach(([x, z, rot, kind], i) => { _q.setFromAxisAngle(Y, rot); _m4.compose(_p.set(x, 0, z), _q, _s); im.setMatrixAt(i, _m4); im.setColorAt(i, col.set(kind ? '#1a1a1a' : '#9c7550')); });
  im.castShadow = true; im.receiveShadow = true;
  scene.add(im);
}
function passiveRow(x, z, n, dx, dz, rot = 0, kind = 0) { for (let i = 0; i < n; i++) PASSIVES.push([x + dx * i, z + dz * i, rot, kind]); }

/* misc parts. Everything with an "egg" tag answers back when poked. */
const EGG_PICK = [];
function tagEgg(obj, kind, tag, data = {}) { obj.traverse((o) => { o.userData.egg = kind; o.userData.tag = tag; o.userData.ed = data; }); EGG_PICK.push(obj); }
const LEDS = [];
function led(x, z, name, color, hz = 0) {
  const g = group(x, z);
  const b = body(1.2, 0.4, 0.7, M.plastic); b.position.y = 0.2;
  const dome = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.5), new THREE.MeshBasicMaterial({ color: '#000', toneMapped: false }));
  dome.position.y = 0.46;
  g.add(b, dome);
  const L = { mat: dome.material, color: new THREE.Color(color), hz, phase: rnd() * 6, flash: 0 };
  LEDS.push(L);
  tagEgg(g, name === 'PWR' ? 'pwr' : 'led', name + ' LED', { L });
  label(name, x, z + 1.1, { size: 0.55, align: 'center', valign: 'top' });
}
function elco(x, z, r = 1.25, h = 2.4) {
  const top = topTex(2, 2, (c, W, H) => { c.strokeStyle = '#6d6d68'; c.lineWidth = W * 0.05; c.beginPath(); c.moveTo(W * 0.5, H * 0.2); c.lineTo(W * 0.5, H * 0.8); c.moveTo(W * 0.2, H * 0.5); c.lineTo(W * 0.8, H * 0.5); c.stroke(); }, { bg: '#c9c9c4', brushed: true, ppu: 48 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), [new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.35 }), new THREE.MeshStandardMaterial({ map: top, metalness: 1, roughness: 0.3 }), M.plastic]);
  m.position.set(x, h / 2 + 0.1, z); m.castShadow = true; scene.add(m);
  tagEgg(m, 'cap', 'Electrolytic capacitor', { m, t: 9 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(r * 2.1, 0.2, r * 2.1), M.plastic); base.position.set(x, 0.1, z); scene.add(base);
  silkRect(x, z, r * 2.4, r * 2.4, {});
}
function inductor(x, z, txt = '4R7') {
  const t = topTex(3.4, 3.4, (c, W, H, ppu) => { etch(c, txt, W / 2, H / 2, 1.2 * ppu, 'mono', '#77746c', 'center'); }, { bg: '#2a2a2a', ppu: 48 });
  const b = body(3.4, 1.8, 3.4, new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: '#262626', roughness: 0.7 }));
  b.position.set(x, 0.9, z); scene.add(b);
  tagEgg(b, 'inductor', '4.7 µH inductor', { m: b, t: 9 });
  silkRect(x, z, 4, 4, {});
}
function dpak(x, z) {
  const b = body(3.6, 1.1, 3.0, new THREE.MeshStandardMaterial({ map: topTex(3.6, 3, (c, W, H, ppu) => etch(c, 'AMS1117', 0.3 * ppu, 1.5 * ppu, 0.5 * ppu), { ppu: 48 }), roughness: 0.6 }));
  b.position.set(x, 0.65, z); scene.add(b);
  tagEgg(b, 'reg', 'AMS1117 regulator', { m: b, t: 9 });
  const tab = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, 1.6), M.tin); tab.position.set(x, 0.12, z - 2.0); tab.castShadow = true; scene.add(tab);
  for (const dx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 1.4), M.tin); l.position.set(x + dx, 0.1, z + 2.0); scene.add(l); }
}
function xtal(x, z) {
  const t = topTex(5, 2.2, (c, W, H, ppu) => etch(c, '16.000 MHZ', 0.4 * ppu, 1.1 * ppu, 0.52 * ppu, 'mono', '#5a5954'), { bg: '#c3c3bd', brushed: true, ppu: 48 });
  const b = body(5, 1.2, 2.2, new THREE.MeshStandardMaterial({ map: t, metalness: 1, roughness: 0.3 }), M.metal);
  b.position.set(x, 0.7, z); scene.add(b);
  tagEgg(b, 'xtal', '16 MHz crystal', { m: b, t: 9 });
  silkRect(x, z, 5.8, 3, {}); silkTxt('Y1', x - 2.9, z - 2.1, 0.6);
}
function mountHole(x, z) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.6, 40).rotateX(-Math.PI / 2), M.goldMatte); ring.position.set(x, 0.035, z);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32).rotateX(-Math.PI / 2), M.black); hole.position.set(x, 0.033, z);
  scene.add(ring, hole);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; VIAS.push([x + Math.cos(a) * 2.05, z + Math.sin(a) * 2.05]); }
}
const DESK_Y = -BT - 3.2;
const SCREWS = [];
function buildDesk() {
  const [c, g] = cnv(512, 512);
  g.fillStyle = '#0c0c0b'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512 * 512 * 0.04; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.05)'; g.fillRect(Math.random() * 512, Math.random() * 512, 1.2, 1.2); }
  for (let i = 0; i < 10; i++) {
    const p = i * 51.2 + 0.5, major = i % 5 === 0;
    g.strokeStyle = major ? 'rgba(242,236,224,0.085)' : 'rgba(242,236,224,0.035)'; g.lineWidth = major ? 2 : 1;
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.moveTo(0, p); g.lineTo(512, p); g.stroke();
  }
  const tex = toTex(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; const SZ = 1000; tex.repeat.set(SZ / 20, SZ / 20);
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(SZ, SZ).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96, metalness: 0, envMapIntensity: 0.12 }));
  mat.position.set(0, DESK_Y, 0); mat.receiveShadow = true; scene.add(mat);
  const brass = new THREE.MeshStandardMaterial({ color: '#b08a4a', metalness: 1, roughness: 0.42 });
  const oxide = new THREE.MeshStandardMaterial({ color: '#202022', metalness: 0.85, roughness: 0.5 });
  const legGeo = new THREE.CylinderGeometry(1.25, 1.25, -BT - DESK_Y, 6);
  const headGeo = new THREE.CylinderGeometry(1.2, 1.38, 0.55, 28), slotA = new THREE.BoxGeometry(1.5, 0.12, 0.26), slotB = new THREE.BoxGeometry(0.26, 0.12, 1.5);
  for (const [x, z] of [[-59.5, -36], [59.5, -36], [-59.5, 36.5], [59.5, 36.5]]) {
    const leg = new THREE.Mesh(legGeo, brass); leg.position.set(x, (DESK_Y - BT) / 2, z); leg.castShadow = true; scene.add(leg);
    const sg = new THREE.Group(); sg.position.set(x, 0.3, z); scene.add(sg);
    const head = new THREE.Mesh(headGeo, oxide); head.castShadow = true; sg.add(head);
    for (const slot of [slotA, slotB]) { const sl = new THREE.Mesh(slot, M.black); sl.position.y = 0.25; sl.rotation.y = 0.5; sg.add(sl); }
    const S = { g: sg, out: 0, target: 0, t: 0 }; SCREWS.push(S);
    tagEgg(sg, 'screw', 'M3 screw', { S });
  }
}
function fiducial(x, z) {
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24).rotateX(-Math.PI / 2), M.gold); d.position.set(x, 0.035, z); scene.add(d);
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.3, 16), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(x, 0.15, z); scene.add(hit);
  tagEgg(hit, 'fid', 'Fiducial');
  silkJobs.push(() => { bg.strokeStyle = 'rgba(236,230,216,0.4)'; bg.lineWidth = 0.08 * B_PPU; bg.beginPath(); bg.arc(BX(x), BZ(z), 1.2 * B_PPU, 0, Math.PI * 2); bg.stroke(); });
}

/* ─────────────────────────────────────────────
   7. LAYOUT
───────────────────────────────────────────── */
function layout() {
  const P = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
  buildCPU(P.echo, 0, -2);
  buildESP(P.flight, -24, -11);
  buildQFP(P.gemjudge, 24, -11);
  buildBGA(P.bookrec, 26, 6);
  buildEPROM(P.orangecart, -24, 9);
  buildMatrix(P.tripledots, 6, 14);
  buildTFT(-50, -7.5);
  buildUSB(-63.4, 12.5);
  buildHeader(-41, -14, [['link-github', 'GitHub'], ['link-linkedin', 'LinkedIn'], ['link-x', 'X'], ['link-mail', 'Mail']]);

  DOMAIN.forEach((d, i) => buildSOIC(d.id, 'domain', 44, -17 + i * 8.5, 9, 4.2, 8, [[d.name.toUpperCase(), 1.55, 1.5, 'disp', '#cfc9bd'], ['D' + (i + 1) + ' · ' + d.idx + ' / 05', 3.2, 0.5, 'mono']], { data: d, focus: { d: 34 } }));
  TIMELINE.forEach((t, i) => buildSOIC(t.id, 'time', TX(i), 27.5, 4.6, 3.9, 4, [[t.code, 1.5, 1.25, 'disp', '#cfc9bd'], ['T' + (i + 1) + ' · ' + t.year, 3.0, 0.48, 'mono']], { data: t }));
  buildNext(TX(TIMELINE.length), 27.5);

  // the name, standing on the north edge
  buildLetters();

  /* silkscreen headings and text */
  label('I. THE WORK', -33, -25.6, { font: 'disp', size: 2.6, valign: 'top' });
  label('II. THE DOMAIN', 38.6, -25.6, { font: 'disp', size: 2.6, valign: 'top' });
  label('III. TIMELINE', -62, 19.4, { font: 'disp', size: 2.6, valign: 'top' });
  label('IV. THE PERSON', -62, -25.6, { font: 'disp', size: 2.6, valign: 'top' });
  label("I BUILD THINGS FROM THE GROUND UP. BACKEND FIRST, BUT I'LL SHIP THE WHOLE PRODUCT IF I HAVE TO.", 0, -28.6, { size: 0.86, align: 'center', track: 0.08, color: 'rgba(236,230,216,0.78)' });
  label(PERSON.quote, -62, 4.6, { font: 'serif', size: 1.15, maxW: 20, valign: 'top' });
  label('RESUME ↓', -60, 10.2, { size: 0.82, valign: 'middle', track: 0.1 });
  label('CA-01 · THE BOARD · REV 2026', -61.5, -39.2, { size: 0.62, valign: 'middle', track: 0.08, color: 'rgba(236,230,216,0.6)' });
  label('BACKEND ENGINEER · 500L · ABUJA', 61.5, -39.2, { size: 0.62, align: 'right', valign: 'middle', track: 0.08, color: 'rgba(236,230,216,0.6)' });
  label('BUILT FROM THE GROUND UP · NO RACCOONS', 61.5, 40.7, { size: 0.56, align: 'right', valign: 'middle', track: 0.08, color: 'rgba(236,230,216,0.5)' });
  label('U1 · ECHO BACKEND', -9.6, 8.5, { size: 0.6, valign: 'top', color: 'rgba(236,230,216,0.62)' });
  label('DO NOT TOUCH WHILE SHIPPING', 9.7, -12.2, { size: 0.42, align: 'right', valign: 'bottom', color: 'rgba(236,230,216,0.4)' });
  label('U2 · FLIGHT COMPUTER', -24, -1.9, { size: 0.6, align: 'center', valign: 'top', color: 'rgba(236,230,216,0.62)' });
  label('U3 · GEMJUDGE · I ROTATE, I JUDGE', 24, -4.4, { size: 0.56, align: 'center', valign: 'top', color: 'rgba(236,230,216,0.62)' });
  label('U4, U5 · SEMANTIC BOOK REC', 26, 10.9, { size: 0.6, align: 'center', valign: 'top', color: 'rgba(236,230,216,0.62)' });
  label('U6 · ORANGE CART', -24, 13.5, { size: 0.6, align: 'center', valign: 'top', color: 'rgba(236,230,216,0.62)' });
  label('U7 · TRIPLEDOTS', 6, 20.1, { size: 0.6, align: 'center', valign: 'top', color: 'rgba(236,230,216,0.62)' });
  DOMAIN.forEach((d, i) => label(d.tools.toUpperCase(), 50.3, -18.6 + i * 8.5, { size: 0.62, maxW: 12.4, valign: 'top', lh: 1.45, color: d.id === 'd-frontend' ? '#d5ae63' : SILK }));
  TIMELINE.forEach((t, i) => {
    const x = TX(i);
    label(t.year, x, 22.6, { font: 'disp', size: 2.1, align: 'center', valign: 'top' });
    label(t.what.toUpperCase(), x, 36.6, { size: 0.56, align: 'center', valign: 'top', maxW: 12.4, lh: 1.4, color: 'rgba(236,230,216,0.78)' });
    label(t.org, x, 38.5, { font: 'serif', size: 0.9, align: 'center', valign: 'top', maxW: 12.4 });
  });
  const xn = TX(TIMELINE.length);
  label('2027', xn, 22.6, { font: 'disp', size: 2.1, align: 'center', valign: 'top', color: 'rgba(236,230,216,0.35)' });
  label('U_NEXT · DNP', xn, 36.6, { size: 0.56, align: 'center', valign: 'top', color: 'rgba(236,230,216,0.6)' });
  label('Your team?', xn, 38.5, { font: 'serif', size: 0.9, align: 'center', valign: 'top', color: '#d5ae63' });

  /* nets (traces) */
  // U1 → U2 Flight Computer
  net(['echo', 'flight'], [0, 1, 2, 3, 4].map((i) => r45([[-9.6, -8.8 + i], [-12.5, -8.8 + i], [-16.5, -12.8 + i], [-17.6, -12.8 + i]])));
  // U1 → U6 Orange Cart (north pins)
  net(['echo', 'orangecart'], [0, 1, 2, 3, 4].map((i) => r45([[-9.6, 1 + i * 0.9], [-12 - i * 0.9, 1 + i * 0.9], [-12 - i * 0.9 - 3.4, 4.4], [-15.4 - i * 1.185 - 0.25, 4.4], [-15.4 - i * 1.185 - 0.25, 5.4]])));
  // U1 → U3 GemJudge
  net(['echo', 'gemjudge'], [0, 1, 2, 3, 4].map((i) => r45([[9.6, -9.6 + i], [12.5, -9.6 + i], [15.5, -12.6 + i], [18.2, -12.6 + i]])));
  // U1 → U4/U5 memory
  net(['echo', 'bookrec'], [0, 1, 2, 3].map((i) => r45([[9.6, 1.6 + i], [14 - i * 0.6, 1.6 + i], [16.5 - i * 0.6, 4.1 + i], [20.3, 4.1 + i]])), { viaStart: false });
  // U1 → U7 matrix
  net(['echo', 'tripledots'], [0, 1, 2, 3].map((i) => r45([[3 + i, 7.6], [3 + i, 8.6]])), { vias: false });
  // U1 → domain spine
  const spine = [];
  [0, 1, 2].forEach((i) => spine.push(r45([[9.6, -2.6 + i * 0.8], [33.6 + i * 0.8, -2.6 + i * 0.8]])));
  net(['echo'], spine, { vias: false });
  DOMAIN.forEach((d, i) => {
    const zc = -17 + i * 8.5;
    net([d.id], [0, 1, 2].map((k) => r45([[33.6 + k * 0.8, -2.6 + k * 0.8], [33.6 + k * 0.8, zc - 0.8 + k * 0.8], [38.9, zc - 0.8 + k * 0.8]])), { vias: false });
    passiveRow(37.4, zc - 2.6, 2, 0, 5.2, Math.PI / 2, i % 2);
  });
  // U1 → person bus (around the ESP32)
  net(['echo', 'person'], [0, 1, 2, 3].map((i) => r45([[-7.8 + i * 0.9, -11.6], [-7.8 + i * 0.9, -21.2 - i * 0.9], [-36.4 + i * 0.9, -21.2 - i * 0.9], [-41.2, -16.4 - i * 0.9 + 3.6]], false)));
  // header pins
  net(['link-github', 'link-linkedin', 'link-x', 'link-mail', 'person'], [0, 1, 2, 3].map((i) => r45([[-41, -14 + i * 2.5], [-43.9, -14 + i * 2.5]])), { vias: false, w: 0.3 });
  // timeline bus
  const busZ = [33.0, 33.75, 34.5, 35.25];
  net(TIMELINE.map((t) => t.id).concat(['next']), busZ.map((zb) => [[-58, zb], [55.4, zb]]), { speed: 0.8, viaStart: true });
  TIMELINE.concat([{ id: 'next' }]).forEach((t, i) => {
    const x = TX(i);
    net([t.id], [-1, 1].map((s) => r45([[x + s * 0.6, 29.9], [x + s * 0.6, 32.2 + (s > 0 ? 1.5 : 0.75)]])), { vias: false, w: 0.28 });
  });
  // U1 → timeline drop
  net(['echo'].concat(TIMELINE.map((t) => t.id)), [0, 1, 2].map((i) => r45([[-8.4 + i * 0.8, 7.6], [-8.4 + i * 0.8, 32.2 + i * 0.75 - 0.75 + 0.75]])), { vias: false });
  // power: USB → regulator → inductor → U1
  net(['resume', 'echo', 'person'], [[[-61.3, 12.0], [-56.2, 12.0]], [[-61.3, 13.0], [-56.2, 13.0]]], { w: 0.9, speed: 1.4, vias: false });
  net(['resume', 'echo'], [r45([[-52, 12.5], [-48.8, 12.5]]), r45([[-45.2, 12.5], [-42, 12.5], [-38.5, 16], [-14.6, 16], [-11.6, 13], [-11.6, 7.6]])], { w: 0.9, speed: 1.4 });
  // U1 → letters, a short bus north
  net(['echo'], [0, 1, 2, 3, 4, 5].map((i) => r45([[-2.5 + i, -11.6], [-2.5 + i, -24.5], [-4.5 + i * 1.8, -26.5], [-4.5 + i * 1.8, -31.2]])));

  /* small parts */
  passiveRow(-12.6, -14.6, 3, 0, 1.2, Math.PI / 2, 0);
  passiveRow(11.5, -15, 4, 1.2, 0, 0, 1);
  passiveRow(11, 2.2, 3, 0, 1.25, Math.PI / 2, 0);
  passiveRow(-14.8, 18.6, 5, 1.3, 0, 0, 1);
  passiveRow(13.2, 17, 4, 0, 1.2, Math.PI / 2, 0);
  passiveRow(-36, -4, 4, 0, 1.3, Math.PI / 2, 1);
  passiveRow(-55.8, 16.2, 3, 1.3, 0, 0, 0);
  passiveRow(20, 18, 5, 1.25, 0, 0, 0);
  passiveRow(28, -19.6, 4, 1.3, 0, 0, 1);
  for (let i = 0; i < TIMELINE.length; i++) passiveRow(TX(i) + 3.9, 24.6, 2, 0, 1.2, Math.PI / 2, i % 2);
  dpak(-54.1, 12.5);
  inductor(-47, 12.5);
  elco(-49.4, 17.4); elco(-45.6, 17.6, 1.05, 2.0);
  xtal(-13, -15.4);
  led(-40.4, 9.2, 'PWR', '#ffcc80');
  led(-37.8, 9.2, 'ACT', '#ffcc80', 3.1);
  led(-35.2, 9.2, 'SIG', '#ffcc80', 1.7);
  for (const [x, z] of [[-59.5, -36], [59.5, -36], [-59.5, 36.5], [59.5, 36.5]]) mountHole(x, z);
  fiducial(-56.5, -31); fiducial(56.5, -31); fiducial(56.5, 31.2);
  // stitching vias along the border
  for (let x = -58; x <= 58; x += 2.4) { VIAS.push([x, -41.5]); VIAS.push([x, 41.5]); }
  for (let z = -38; z <= 38; z += 2.4) { VIAS.push([-63, z]); VIAS.push([63, z]); }
  // a via field under the CPU fan-out
  for (let i = 0; i < 26; i++) VIAS.push([rr(-8, 8), rr(8.6, 9.6) * (rnd() > 0.5 ? 1 : -1) - 1.6]);
  // district frames
  silkRect(0, -3.5, 70, 45, { corners: 2.4, color: 'rgba(236,230,216,0.35)' });
  silkRect(50.5, -0.2, 25, 46, { corners: 2.4, color: 'rgba(236,230,216,0.35)' });
  silkRect(-49.5, -6.8, 27, 37.6, { corners: 2.4, color: 'rgba(236,230,216,0.35)' });
  silkRect(-3, 31.4, 120, 18.6, { corners: 2.4, color: 'rgba(236,230,216,0.35)' });
  silkTxt('R12', 11.2, 1.3, 0.5); silkTxt('C40', -15, 17.7, 0.5); silkTxt('L1', -47, 10.2, 0.6); silkTxt('U8', -54.1, 9.6, 0.6); silkTxt('C1', -49.4, 15.3, 0.55); silkTxt('C2', -45.6, 15.6, 0.55);
  silkTxt('GEOMETRY APPROVED', 57, 39.4, 0.42, 'right', 'rgba(236,230,216,0.35)');
  silkTxt('SHIP ON THURSDAY', -9.6, -12.9, 0.42, 'right', 'rgba(236,230,216,0.45)');
}

/* ─────────────────────────────────────────────
   8. THE NAME (Big Shoulders Display, extruded)
───────────────────────────────────────────── */
const LETTERS = [];
function glyphGeo(ch, H) {
  const g = GLYPHS.glyphs[ch], s = H / 1600;
  const path = new THREE.ShapePath();
  const re = /([MLQCZ])([^MLQCZ]*)/g; let m, lx = null, ly = null;
  while ((m = re.exec(g.o))) {
    const n = m[2].trim() ? m[2].trim().split(/\s+/).map((v) => +v * s) : [];
    if (m[1] === 'M') { path.moveTo(n[0], n[1]); lx = n[0]; ly = n[1]; }
    else if (m[1] === 'L') { if (Math.abs(n[0] - lx) + Math.abs(n[1] - ly) > 1e-5) path.lineTo(n[0], n[1]); lx = n[0]; ly = n[1]; }
    else if (m[1] === 'Q') { path.quadraticCurveTo(n[0], n[1], n[2], n[3]); lx = n[2]; ly = n[3]; }
    else if (m[1] === 'C') { path.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]); lx = n[4]; ly = n[5]; }
  }
  const geo = new THREE.ExtrudeGeometry(path.toShapes(), { depth: 1.7, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.08, bevelSegments: 2, curveSegments: 6 });
  return { geo, adv: g.a * s };
}
function buildLetters() {
  const H = 8.4, words = 'COVENANT ADEOGO';
  const parts = []; let x = 0;
  for (const ch of words) { if (ch === ' ') { x += 2.6; continue; } const { geo, adv } = glyphGeo(ch, H); parts.push({ geo, x, ch }); x += adv * 0.98; }
  const total = x;
  parts.forEach((p, i) => {
    const m = new THREE.Mesh(p.geo, M.letter);
    m.castShadow = true; m.receiveShadow = true;
    const g = new THREE.Group(); g.add(m);
    g.position.set(p.x - total / 2, 0.08, -35);
    scene.add(g);
    const L = { g, y: 0.08, vy: 0, settled: false, delay: 0.25 + i * 0.06, t: 0, i };
    LETTERS.push(L);
    tagEgg(g, 'letter', null, { L });
  });
}

/* ─────────────────────────────────────────────
   9. SIGNAL PULSES
───────────────────────────────────────────── */
const PULSES = [];
let pulsePts = null;
function glowTex() {
  const [c, g] = cnv(64, 64);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return toTex(c, false);
}
const GLOW = glowTex();
const USB_P = new THREE.Vector2(-62, 12.5);
function buildPulses() {
  for (const N of NETS) for (const info of N.paths) {
    const n = Math.max(1, Math.round(info.len / 22));
    for (let k = 0; k < n; k++) {
      const st = info.p[0], d = Math.hypot(st[0] - USB_P.x, st[1] - USB_P.y);
      PULSES.push({ N, info, s: (k / n) * info.len + rr(0, 3), v: rr(13, 21), wake: d / 95 });
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PULSES.length * 3), 3));
  geo.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(PULSES.length), 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { map: { value: GLOW }, uScale: { value: innerHeight * 0.5 }, uColor: { value: new THREE.Color(3.2, 2.4, 1.35) } },
    vertexShader: 'attribute float aA; varying float vA; uniform float uScale; void main(){ vA = aA; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = (1.1 + aA * 0.9) * uScale / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; uniform vec3 uColor; varying float vA; void main(){ float a = texture2D(map, gl_PointCoord).a * vA; if (a < 0.01) discard; gl_FragColor = vec4(uColor * a, a); }',
  });
  pulsePts = new THREE.Points(geo, mat);
  pulsePts.frustumCulled = false;
  scene.add(pulsePts);
}
const _v2 = { x: 0, z: 0 };
function updatePulses(dt, power) {
  const pa = pulsePts.geometry.attributes.position.array, aa = pulsePts.geometry.attributes.aA.array;
  PULSES.forEach((P, i) => {
    const live = power * 1.6 - P.wake;
    const boost = (1 + P.N.glow * 1.6) * (1 + 2.2 * Math.min(1, state.boost));
    P.s += P.v * P.N.speed * boost * dt;
    if (P.s > P.info.len) P.s -= P.info.len;
    at(P.info, P.s, _v2);
    pa[i * 3] = _v2.x; pa[i * 3 + 1] = 0.14; pa[i * 3 + 2] = _v2.z;
    const fade = sstep(0, 1.2, P.s) * sstep(P.info.len, P.info.len - 1.2, P.s);
    aa[i] = clamp(live, 0, 1) * fade * (0.55 + P.N.glow * 0.6);
  });
  pulsePts.geometry.attributes.position.needsUpdate = true;
  pulsePts.geometry.attributes.aA.needsUpdate = true;
}

/* ─────────────────────────────────────────────
   10. THE TRACER ORB
───────────────────────────────────────────── */
const orb = new THREE.Group();
{
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.2, 1.9), toneMapped: false }));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(1.0, 0.86, 0.66), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.42 }));
  halo.scale.setScalar(4.4);
  const light = new THREE.PointLight('#ffe7c6', 0, 0, 2);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  orb.add(core, halo, light, hit);
  orb.userData = { light, halo, vx: 0, vz: 0, x: USB_P.x, z: USB_P.y, y: 3.2 };
  hit.userData.egg = 'orb'; hit.userData.tag = 'The tracer'; EGG_PICK.push(hit);
  orb.visible = false;
  scene.add(orb);
}

/* ─────────────────────────────────────────────
   11. PHOTO ON THE TFT
───────────────────────────────────────────── */
function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
async function preparePhoto() {
  let img = null;
  for (const src of [PHOTO, 'user.jpg']) { try { img = await loadImage(src); break; } catch (e) { /* try next */ } }
  const W = 240, H = 320;
  const [cc, cg] = cnv(W, H);
  if (img) {
    const ar = W / H, sw = Math.min(img.width, img.height * ar), sh = sw / ar;
    const sx = (img.width - sw) / 2, sy = Math.max(0, img.height * 0.2);
    cg.drawImage(img, sx, Math.min(sy, img.height - sh), sw, sh, 0, 0, W, H);
  } else {
    cg.fillStyle = '#111'; cg.fillRect(0, 0, W, H); cg.fillStyle = '#f2ece0'; cg.font = fontStr('disp', 64); cg.textAlign = 'center'; cg.fillText('CA', W / 2, H / 2);
  }
  const [dc, dg] = cnv(W, H);
  const src = cg.getImageData(0, 0, W, H), out = dg.createImageData(W, H);
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) lum[i] = (0.299 * src.data[i * 4] + 0.587 * src.data[i * 4 + 1] + 0.114 * src.data[i * 4 + 2]) / 255;
  // contrast lift, then Atkinson dithering
  for (let i = 0; i < W * H; i++) lum[i] = clamp((lum[i] - 0.12) * 1.45, 0, 1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, o = lum[i] > 0.5 ? 1 : 0, e = (lum[i] - o) / 8;
    lum[i] = o;
    for (const [dx, dy] of [[1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < W && yy < H) lum[yy * W + xx] += e; }
    out.data[i * 4] = o ? 242 : 8; out.data[i * 4 + 1] = o ? 236 : 8; out.data[i * 4 + 2] = o ? 224 : 7; out.data[i * 4 + 3] = 255;
  }
  dg.putImageData(out, 0, 0);
  tft.dither = dc; tft.color = cc;
}
function drawScreen() {
  const g = tft.g, W = 240, H = 320, b = tft.boot;
  g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  if (b <= 0) return;
  const rows = Math.floor(H * clamp(b, 0, 1));
  g.save(); g.beginPath(); g.rect(0, 0, W, rows); g.clip();
  g.drawImage(tft.dither, 0, 0);
  if (tft.develop > 0) { g.globalAlpha = tft.develop; g.drawImage(tft.color, 0, 0); g.globalAlpha = 1; }
  g.restore();
  if (b < 1) { g.fillStyle = '#f2ece0'; g.fillRect(0, rows, W, 2); }
  tft.tex.needsUpdate = true;
}

/* ─────────────────────────────────────────────
   12. SOUND (same whisper-quiet synth as the main site)
───────────────────────────────────────────── */
const SFX = (() => {
  let ctx = null, on = true;
  const arm = () => { try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { /* no audio */ } };
  addEventListener('pointerdown', arm); addEventListener('keydown', arm);
  const ok = () => on && ctx && ctx.state === 'running';
  function tone(f, dur, vol, type = 'sine', delay = 0) {
    if (!ok()) return;
    const t0 = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + dur);
  }
  function noise(dur, freq, Q, vol) {
    if (!ok()) return;
    const len = Math.ceil(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = Q;
    g.gain.setValueAtTime(vol, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    s.connect(bp); bp.connect(g); g.connect(ctx.destination); s.start();
  }
  function sweep(f0, f1, dur, vol, type = 'sine') {
    if (!ok()) return;
    const t0 = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + dur);
  }
  return {
    chime() { [784, 988, 1319].forEach((f, i) => tone(f, 0.22, 0.03, 'triangle', i * 0.07)); },
    pop() { noise(0.09, 1800, 1.2, 0.08); tone(140, 0.12, 0.05); },
    tick() { noise(0.025, 3200, 2, 0.03); },
    ratchet() { for (let i = 0; i < 4; i++) noise(0.02, 2400, 3, 0.03); [0, 0.05, 0.1, 0.15].forEach((d) => tone(2600, 0.015, 0.012, 'square', d)); },
    down() { sweep(420, 50, 0.7, 0.05); },
    up() { sweep(60, 520, 0.9, 0.035, 'triangle'); },
    thud() { tone(55, 0.18, 0.09); noise(0.06, 900, 0.8, 0.04); },
    tap() { tone(1100, 0.035, 0.018); tone(1800, 0.02, 0.008, 'sine', 0.008); },
    blip() { tone(520, 0.08, 0.03, 'triangle'); tone(780, 0.06, 0.02, 'triangle', 0.05); },
    set(v) { on = v; }, get on() { return on; },
  };
})();

/* ─────────────────────────────────────────────
   13. CAMERA, CONTROLS, FLIGHTS
───────────────────────────────────────────── */
const controls = new MapControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.085;
controls.screenSpacePanning = false;
controls.minDistance = 9;
controls.maxDistance = 240;
controls.minPolarAngle = 0.1;
controls.maxPolarAngle = 1.18;
controls.zoomToCursor = true;
controls.zoomSpeed = 1.1;
let flight = null;
/* Fit world boxes into the part of the screen the UI leaves free.
   Camera angle is fixed, so every constraint is linear in camera position:
   solve for the closest camera that keeps all corners inside the rect. */
function freeRect(withPanel) {
  const W = innerWidth, H = innerHeight;
  let top = $('#top').getBoundingClientRect().bottom + 10, bottom = H - 10, left = 14, right = W - 14;
  if (!(withPanel && narrow())) bottom = Math.min(bottom, $('#nav').getBoundingClientRect().top - 12);
  if (withPanel) {
    const pn = $('#panel');
    if (narrow()) bottom = Math.min(bottom, H - pn.offsetHeight - 10);
    else right = Math.min(right, W - 24 - pn.offsetWidth - 18);
  }
  return { L: (left / W) * 2 - 1, R: (right / W) * 2 - 1, T: 1 - (top / H) * 2, B: 1 - (bottom / H) * 2 };
}
function frame(boxes, o = {}) {
  const polar = o.polar ?? 0.62, az = o.az ?? 0, r = freeRect(o.panel);
  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tanH = tanV * camera.aspect;
  const fwd = new THREE.Vector3().setFromSphericalCoords(1, polar, az).negate();
  const right = new THREE.Vector3().crossVectors(fwd, Y).normalize(), up = new THREE.Vector3().crossVectors(right, fwd);
  const a = r.R * tanH, b = -r.L * tanH, c = r.T * tanV, e = -r.B * tanV;
  const pts = [];
  for (const [x0, x1, z0, z1, y1 = 2] of boxes) for (const x of [x0, x1]) for (const y of [0, y1]) for (const z of [z0, z1]) pts.push([x * right.x + y * right.y + z * right.z, x * up.x + y * up.y + z * up.z, x * fwd.x + y * fwd.y + z * fwd.z]);
  let hA = -1e9, hB = 1e9, vA = -1e9, vB = 1e9;
  for (const [u, v, w] of pts) { hA = Math.max(hA, u - a * w); hB = Math.min(hB, u + b * w); vA = Math.max(vA, v - c * w); vB = Math.min(vB, v + e * w); }
  const Pw = Math.min((hB - hA) / (a + b), (vB - vA) / (c + e));
  let uLo = -1e9, uHi = 1e9, vLo = -1e9, vHi = 1e9;
  for (const [u, v, w] of pts) { const dep = w - Pw; uLo = Math.max(uLo, u - a * dep); uHi = Math.min(uHi, u + b * dep); vLo = Math.max(vLo, v - c * dep); vHi = Math.min(vHi, v + e * dep); }
  const Pu = lerp(uHi, uLo, ((o.hBias ?? 0) + 1) / 2), Pv = lerp(vHi, vLo, ((o.vBias ?? 0) + 1) / 2);
  const P = right.multiplyScalar(Pu).addScaledVector(up, Pv).addScaledVector(fwd, Pw);
  let t = -P.y / fwd.y;
  const min = o.min ?? 16;
  if (t < min) { P.addScaledVector(fwd, t - min); t = min; }
  return { T: P.clone().addScaledVector(fwd, t), P };
}
function flyView(v, dur = 1.35, o = {}) {
  flight = { t: 0, dur: REDUCED ? 0.01 : dur, fromT: controls.target.clone(), fromP: camera.position.clone(), toT: v.T.clone().setY(0), toP: v.P.clone(), arc: o.arc ?? 0.12, then: o.then };
  controls.enabled = false;
  if (hovered) { hovered = null; $('#tag').classList.remove('on'); cv.classList.remove('hovering'); }
}
/* slide the camera in its own image plane so a box sits mid-screen again */
function recenter(boxes, vBias = 0, dur = 0.8) {
  const r = freeRect(false), m = camera.matrixWorld.elements;
  const right = new THREE.Vector3(m[0], m[1], m[2]), up = new THREE.Vector3(m[4], m[5], m[6]), fwd = new THREE.Vector3(-m[8], -m[9], -m[10]);
  if (fwd.y > -0.05) return;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, dsum = 0, n = 0;
  const q = new THREE.Vector3();
  for (const [a0, a1, b0, b1, h = 2] of boxes) for (const x of [a0, a1]) for (const y of [0, h]) for (const z of [b0, b1]) {
    q.set(x, y, z); dsum += q.clone().sub(camera.position).dot(fwd); n++;
    q.project(camera); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y);
  }
  const w = dsum / n, tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tanH = tanV * camera.aspect;
  const dx = (x0 + x1) / 2 - (r.L + r.R) / 2;
  const dy = vBias < 0 ? Math.min(y0 - r.B, (y0 + y1) / 2 - (r.T + r.B) / 2) : (y0 + y1) / 2 - (r.T + r.B) / 2;
  const P = camera.position.clone().addScaledVector(right, dx * w * tanH).addScaledVector(up, dy * w * tanV);
  flyView({ P, T: P.clone().addScaledVector(fwd, -P.y / fwd.y) }, dur);
}
const edgeItem = (it) => it.kind === 'time' || it.kind === 'next';
function itemBox(it) {
  if (it.focus && it.focus.box) return [it.focus.box];
  const B = new THREE.Box3().setFromObject(it.obj), sx = B.max.x - B.min.x, sz = B.max.z - B.min.z;
  const pad = Math.max(edgeItem(it) ? 11 : 8, 0.7 * Math.max(sx, sz)) * (narrow() ? 0.62 : 1);
  return [[B.min.x - pad, B.max.x + pad, B.min.z - pad, B.max.z + pad + 2, B.max.y]];
}
function stepFlight(dt) {
  if (!flight) return;
  flight.t += dt;
  const u = clamp(flight.t / flight.dur, 0, 1), k = flight.arc ? ease(u) : u * u * (3 - 2 * u);
  controls.target.lerpVectors(flight.fromT, flight.toT, k);
  camera.position.lerpVectors(flight.fromP, flight.toP, k);
  camera.position.y += Math.sin(Math.PI * k) * flight.fromP.distanceTo(flight.toP) * flight.arc;
  if (flight.t >= flight.dur) { const nx = flight.then; flight = null; controls.enabled = true; if (nx) nx(); }
}
function goSection(name, line = true) {
  const S = SECTIONS[name]; if (!S) return;
  document.querySelectorAll('#nav button').forEach((btn) => btn.setAttribute('aria-current', String(btn.dataset.sec === name)));
  if (line) say(S.line);
  noteVisit(name);
  if (name === 'person') { openItem('person'); return; }
  closePanel(false);
  const D = narrow() ? S.mdolly : S.dolly;
  if (D && !REDUCED) {
    const a = frame(D[0], S), b = frame(D[1], S);
    flyView(a, 1.35, { then: () => flyView(b, narrow() ? 7.5 : 6.5, { arc: 0 }) });
  } else flyView(frame(narrow() && S.mbox ? S.mbox : S.box, S));
  if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
}

/* ─────────────────────────────────────────────
   14. PANEL + UI
───────────────────────────────────────────── */
let panelOpen = false, current = null, hovered = null;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const GROUPS = { project: PROJECTS.map((p) => p.id), domain: DOMAIN.map((d) => d.id), time: TIMELINE.map((t) => t.id).concat(['next']) };
function html(it) {
  const nav = (kind) => GROUPS[kind] ? '<div class="p-nav"><button data-step="-1" aria-label="Previous">←</button><button data-step="1" aria-label="Next">→</button></div>' : '';
  if (it.kind === 'project') {
    const p = it.data, d = DATASHEETS[p.id];
    const l = d && d.links && d.links[0];
    const meta = d ? [d.period, d.status].filter(Boolean).join(' · ') : '';
    return `<p class="p-label">${esc(p.ref)} · ${esc(p.num)}</p><h2 class="p-name">${esc(p.name)}</h2><p class="p-org">${esc(d ? d.tagline : p.org)}</p>
      <p class="p-body">${esc(d ? d.summary : p.blurb)}</p>${meta ? `<p class="p-meta">${esc(meta)}</p>` : ''}<p class="p-stack">${esc(p.stack)}</p>
      <div class="p-actions">${d ? `<button class="btn" data-ds="${p.id}">Read datasheet</button>` : ''}${l ? `<a class="btn ghost" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>` : ''}${nav('project')}</div>`;
  }
  if (it.kind === 'domain') {
    const d = it.data;
    const used = (d.used || []).map((id) => ITEMS.get(id)).filter(Boolean).map((u) => `<button class="p-see" data-open="${u.id}">${esc(itemName(u))} →</button>`).join('');
    return `<p class="p-label">II. The Domain · ${esc(d.idx)} / 05</p><h2 class="p-name">${esc(d.name)}</h2><p class="p-org">${d.id === 'd-frontend' ? 'Reluctantly, but well' : 'In production'}</p>
      <p class="p-stack">${esc(d.tools)}</p>${used ? `<p class="p-meta">Proof on the board</p><div class="p-sees">${used}</div>` : ''}<div class="p-actions">${nav('domain')}</div>`;
  }
  if (it.kind === 'time') {
    const t = it.data, i = TIMELINE.indexOf(t), see = t.see && ITEMS.get(t.see);
    return `<p class="p-label">III. Timeline · ${esc(t.period || t.year)}</p><h2 class="p-name">${esc(t.org)}</h2><p class="p-org">${esc(t.role || t.what)}</p>
      ${t.text ? `<p class="p-body">${esc(t.text)}</p>` : ''}${see ? `<div class="p-sees"><button class="p-see" data-open="${see.id}">${esc(itemName(see))} →</button></div>` : ''}
      <p class="p-meta">Stop ${i + 1} of ${TIMELINE.length} on the bus</p><div class="p-actions">${nav('time')}</div>`;
  }
  if (it.kind === 'next') {
    return `<p class="p-label">U_NEXT · DNP · 2027</p><h2 class="p-name">Your team?</h2><p class="p-org">This footprint is unpopulated.</p>
      <p class="p-body">DNP means do not populate. Rules are rules, unless you have a backend that needs building from the ground up.</p>
      <div class="p-actions"><a class="btn" href="${LINKS.mail}">Populate it ↗</a><a class="btn ghost" href="${esc(LINKS.resume)}"${DL}>↓ Resume</a>${nav('time')}</div>`;
  }
  if (it.kind === 'person') {
    return `<p class="p-label">IV. The Person</p><h2 class="p-name">Covenant Adeogo</h2><p class="p-quote">“${esc(PERSON.quote)}”</p>
      <p class="p-body">${esc(PERSON.text)}</p>
      <div class="p-links"><a href="${LINKS.github}" target="_blank" rel="noopener">GitHub</a><a href="${LINKS.linkedin}" target="_blank" rel="noopener">LinkedIn</a><a href="${LINKS.x}" target="_blank" rel="noopener">X</a><a href="${LINKS.mail}">adeogocovenant@gmail.com</a></div>
      <div class="p-actions"><a class="btn" href="${esc(LINKS.resume)}"${DL}>↓ Resume</a></div>`;
  }
  return '';
}
function openItem(id, fly = true) {
  const it = ITEMS.get(id); if (!it) return;
  $('#tag').classList.remove('on');
  if (it.kind === 'link' || it.kind === 'resume') { activate(it); return; }
  current = it;
  const sec = { project: 'work', domain: 'domain', time: 'timeline', next: 'timeline', person: 'person' }[it.kind];
  noteVisit(sec); explored.add(id);
  document.querySelectorAll('#nav button').forEach((btn) => btn.setAttribute('aria-current', String(btn.dataset.sec === sec)));
  $('#pc').innerHTML = html(it);
  fitName();
  $('#panel').classList.add('open'); document.body.classList.add('panel-open'); panelOpen = true;
  $('#pc').querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => stepItem(+b.dataset.step)));
  $('#pc').querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => openItem(b.dataset.open)));
  $('#pc').querySelectorAll('[data-ds]').forEach((b) => b.addEventListener('click', () => openDatasheet(b.dataset.ds)));
  if (it.kind === 'person') tft.target = 1;
  if (it.kind === 'project') scheduleNudge(); else if (nudge.phase !== 'idle') endNudge(false);
  if (fly) flyView(frame(itemBox(it), { polar: 0.6, panel: true, vBias: edgeItem(it) ? -1 : 0 }));
  SFX.blip();
  hideHint();
  history.replaceState(null, '', '#' + id);
}
/* shrink a long name instead of breaking it mid-word (also covers fallback fonts) */
function fitName() {
  const n = $('#pc .p-name'); if (!n) return;
  n.style.fontSize = '';
  let fs = parseFloat(getComputedStyle(n).fontSize);
  while (fs > 24 && n.scrollWidth > n.clientWidth + 1) { fs -= 2; n.style.fontSize = fs + 'px'; }
}
if (document.fonts) document.fonts.addEventListener?.('loadingdone', fitName);
function stepItem(dir) {
  if (!current) return;
  const list = GROUPS[current.kind] || (current.kind === 'next' ? GROUPS.time : null); if (!list) return;
  const i = list.indexOf(current.id);
  openItem(list[(i + dir + list.length) % list.length]);
}
function closePanel(fly = true) {
  if (!panelOpen) return;
  const it = current;
  if (dsOpen) closeDatasheet();
  if (nudge.phase !== 'idle') endNudge(false);
  $('#panel').classList.remove('open'); document.body.classList.remove('panel-open'); panelOpen = false; current = null;
  if (fly && it) recenter(itemBox(it), edgeItem(it) ? -1 : 0);
}
function openHref(href, download) {
  const a = document.createElement('a'); a.href = href;
  if (download) a.download = 'Covenant-Adeogo-Resume.pdf';
  else if (!href.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener'; }
  document.body.appendChild(a); a.click(); a.remove();
}
function activate(it) {
  if (it.kind === 'resume') { openHref(LINKS.resume, !!DL); toast('Resume.pdf, coming down the USB-C'); SFX.blip(); return; }
  const map = { 'link-github': LINKS.github, 'link-linkedin': LINKS.linkedin, 'link-x': LINKS.x, 'link-mail': LINKS.mail };
  openHref(map[it.id], false);
  toast(it.id === 'link-mail' ? 'adeogocovenant@gmail.com' : it.text + ' ↗'); SFX.blip();
}
/* the datasheet: an in-depth case study, printed on paper, behind every project chip */
let dsOpen = null, dsReturn = null;
const DS_IDS = PROJECTS.map((p) => p.id).filter((id) => DATASHEETS[id]);
function dsHTML(id) {
  const d = DATASHEETS[id], p = PROJECTS.find((q) => q.id === id);
  let n = 0;
  const sec = (title, inner, cls = '') => `<section class="ds-sec ${cls}"><h3 class="ds-h"><b>${++n}</b>${esc(title)}</h3>${inner}</section>`;
  const list = (a) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const mark = (x) => esc(x).replace(/✓/g, '<b class="ok">✓</b>').replace(/✗/g, '<b class="bad">✗</b>');
  const table = (head, rows, cls = '') => `<div class="ds-tw"><table class="ds-t ${cls}">${head ? `<thead><tr>${head.map((x) => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${mark(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const meta = [['Role', d.role], ['Period', d.period], ['Status', d.status]].filter(([, v]) => v);
  const links = (d.links || []).map((l) => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('<br>');
  const figs = (k) => d.figures && d.figures.length ? `<div class="ds-figs">${d.figures.map((f, i) => `<figure class="ds-fig${f.wide ? ' wide' : ''}"><img src="${esc(f.src)}" alt="${esc(f.cap)}" loading="lazy"><figcaption>Figure ${k}-${i + 1}. ${esc(f.cap)}</figcaption></figure>`).join('')}</div>` : '';
  let h = `<div class="ds-in"><p class="ds-part">${esc(d.part)}${p ? ' · ' + esc(p.num) : ''}</p><h2 class="ds-title" id="dsTitle">${esc(d.name)}</h2><p class="ds-tag">${esc(d.tagline)}</p>
    <dl class="ds-meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}${links ? `<div><dt>Links</dt><dd>${links}</dd></div>` : ''}</dl>`;
  h += sec('Features', list(d.features), 'ds-feat');
  h += sec('General description', d.body.map((x) => `<p>${esc(x)}</p>`).join('') + figs(n + 1));
  if (d.theory) h += sec('Theory of operation', `<div class="ds-theory">${d.theory.map((t) => `<div><h4>${esc(t.h)}</h4><p class="ds-eq">${esc(t.eq)}</p><p>${esc(t.p)}</p></div>`).join('')}</div>`);
  if (d.diagram) h += sec('Block diagram', `<div class="ds-dia">${d.diagram.cols.map((c, i) => `${i ? '<span class="ds-arrow" aria-hidden="true">→</span>' : ''}<div class="ds-col"><i>${esc(c.t)}</i>${c.items.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`).join('')}</div><p class="ds-cap">Figure ${n + 1}-1. ${esc(d.diagram.cap)}</p>`);
  if (d.pins && d.pins.length) h += sec('Pin functions', table(['Part', 'Function'], d.pins, 'kv'));
  if (d.specs && d.specs.length) h += sec('Characteristics', table(['Parameter', 'Value'], d.specs, 'kv'));
  for (const b of [].concat(d.bench || [])) h += sec(b.title, `<p>${esc(b.intro)}</p>${table(b.head, b.rows, 'bench')}<p class="ds-cap">${esc(b.note)}</p>`);
  if (d.notes && d.notes.length) h += sec('Application notes', `<div class="ds-notes">${d.notes.map((x, i) => `<div class="ds-note"><h4>${n + 1}.${i + 1} ${esc(x.h)}</h4><p>${esc(x.p)}</p></div>`).join('')}</div>`);
  if (d.history && d.history.length) h += sec('Revision history', table(['Date', 'Change'], d.history, 'kv'));
  h += `<footer class="ds-foot"><span>Covenant Adeogo</span><span>${esc(d.part)} · ${esc(d.name)}</span><span class="print-only">You printed a portfolio. Respect.</span><span>Datasheet · Rev 2026.12</span></footer></div>`;
  return h;
}
function openDatasheet(id) {
  const d = DATASHEETS[id]; if (!d) return;
  if (!current || current.id !== id) openItem(id);
  if (!dsOpen) dsReturn = document.activeElement;
  dsOpen = id;
  endNudge(true);
  if (!dsSeen) { dsSeen = true; store.set('dsSeen', true); }
  dsOpened.add(id); if (dsOpened.size === DS_IDS.length) setTimeout(() => egg('sheets'), 600);
  $('#dsBody').innerHTML = dsHTML(id);
  $('#dsBand').textContent = d.part + ' · ' + d.name;
  $('#ds').classList.add('open'); $('#ds').setAttribute('aria-hidden', 'false'); document.body.classList.add('ds-open');
  $('#dsSheet').scrollTop = 0;
  $('#dsClose').focus({ preventScroll: true });
  history.replaceState(null, '', '#ds-' + id);
  $('#tag').classList.remove('on');
  SFX.blip();
}
function closeDatasheet() {
  if (!dsOpen) return;
  const id = dsOpen; dsOpen = null;
  $('#ds').classList.remove('open'); $('#ds').setAttribute('aria-hidden', 'true'); document.body.classList.remove('ds-open');
  history.replaceState(null, '', '#' + id);
  if (dsReturn && document.contains(dsReturn) && dsReturn.focus) dsReturn.focus({ preventScroll: true });
}
function stepDatasheet(dir) {
  const i = DS_IDS.indexOf(dsOpen);
  const id = DS_IDS[(i + dir + DS_IDS.length) % DS_IDS.length];
  openItem(id); openDatasheet(id);
}
$('#dsClose').addEventListener('click', closeDatasheet);
$('#dsPrev').addEventListener('click', () => stepDatasheet(-1));
$('#dsNext').addEventListener('click', () => stepDatasheet(1));
$('#dsPrint').addEventListener('click', () => { try { window.print(); } catch (e) { /* the preview frame may refuse */ } });
if (window.BOARD_NO_DOWNLOAD) $('#dsPrint').hidden = true;
$('#ds').addEventListener('click', (e) => { if (e.target.id === 'ds') closeDatasheet(); });
$('#ds').addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const f = [...$('#ds').querySelectorAll('button:not([hidden]), a[href]')];
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

let toastT = 0;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2200); }
let sayT = 0;
function say(line) { const el = $('#guide'); el.classList.add('hide'); clearTimeout(sayT); sayT = setTimeout(() => { el.textContent = line; el.classList.remove('hide'); }, 380); }
let hintGone = false;
function hideHint() { if (hintGone) return; hintGone = true; $('#hint').classList.add('gone'); }
$('#px').addEventListener('click', () => closePanel());
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (dsOpen) closeDatasheet(); else closePanel(); return; }
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !(e.target.closest && e.target.closest('input'))) {
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    if (dsOpen) stepDatasheet(dir); else if (panelOpen) stepItem(dir);
  }
});
document.querySelectorAll('#nav button').forEach((b) => b.addEventListener('click', () => { goSection(b.dataset.sec); hideHint(); }));
$('#snd').addEventListener('click', () => { const on = !SFX.on; SFX.set(on); $('#snd').textContent = on ? 'sound on' : 'sound off'; $('#snd').setAttribute('aria-pressed', String(on)); });
$('#resumeTop').href = LINKS.resume;
if (TOUCH) $('#hint').textContent = 'Drag to pan · Pinch to zoom · Tap a chip';

/* picking */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(Y, 0), hitP = new THREE.Vector3();
let pointer = { x: 0, y: 0, active: false, t: 0, downX: 0, downY: 0, downT: 0, gx: 0, gz: 0 };
function pick(cx, cy) {
  ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(PICK, true);
  if (ray.ray.intersectPlane(ground, hitP)) { pointer.gx = hitP.x; pointer.gz = hitP.z; }
  for (const h of hits) if (h.object.userData.id) return ITEMS.get(h.object.userData.id);
  return null;
}
function itemName(it) {
  if (it.kind === 'project') return it.data.ref + ' · ' + it.data.name;
  if (it.kind === 'domain') return it.data.name;
  if (it.kind === 'time') return it.data.year + ' · ' + it.data.org;
  if (it.kind === 'next') return '2027 · Your team?';
  if (it.kind === 'resume') return 'Download resume';
  if (it.kind === 'link') return it.text + ' ↗';
  return 'The person';
}
const cv = renderer.domElement;
cv.addEventListener('pointermove', (e) => {
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; pointer.t = performance.now();
  if (e.pointerType === 'touch') return;
  const it = pick(e.clientX, e.clientY), eg = it ? null : pickEgg();
  if (it !== hovered) { hovered = it; if (it) SFX.tap(); }
  cv.classList.toggle('hovering', !!(it || eg));
  const tag = $('#tag'), text = it ? itemName(it) : eg && eg.userData.tag;
  if (text) { tag.textContent = text; tag.style.left = e.clientX + 'px'; tag.style.top = e.clientY + 'px'; tag.classList.add('on'); } else tag.classList.remove('on');
});
cv.addEventListener('pointerleave', () => { hovered = null; $('#tag').classList.remove('on'); pointer.active = false; });
cv.addEventListener('pointerdown', (e) => { pointer.downX = e.clientX; pointer.downY = e.clientY; pointer.downT = performance.now(); if (flight) { flight = null; controls.enabled = true; } });
cv.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - pointer.downX, e.clientY - pointer.downY) > 7 || performance.now() - pointer.downT > 450) return;
  const it = pick(e.clientX, e.clientY);
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; pointer.t = performance.now();
  if (it) { if (it.id === 'echo') touchCount(); openItem(it.id); return; }
  const eg = pickEgg();
  if (eg) { poke(eg); return; }
  probe(pointer.gx, pointer.gz);
  if (panelOpen) closePanel();
});
cv.addEventListener('dblclick', (e) => { const it = pick(e.clientX, e.clientY); if (it && it.id === 'tripledots') startLife(); });
controls.addEventListener('start', hideHint);
function pickEgg() {
  const hits = ray.intersectObjects(EGG_PICK, true);
  for (const h of hits) if (h.object.userData.egg && (h.object.userData.egg !== 'orb' || orb.visible)) return h.object;
  return null;
}

/* ─────────────────────────────────────────────
   14b. THE TRACER'S VOICE + EASTER EGGS
   Nearly everything you can poke answers back.
───────────────────────────────────────────── */
const store = { get(k, d) { try { const v = localStorage.getItem('board.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('board.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
const EGGS = {
  probe: ['Ten probes, zero shorts. Try a chip next.', 'Click where nothing is. Repeatedly.'],
  screws: ['All four screws out. Please do not disassemble the portfolio.', 'Four corners, four screws.'],
  reboot: ['Have you tried turning it off and on again?', 'Every board has a power light.'],
  xtal: ['', 'Something on the board keeps time.'],
  cap: ['Electrolytic. Mind the polarity. Ask me how I know.', 'The tall round ones store energy.'],
  inductor: ['4.7 µH. Resists sudden change. Unlike me.', 'A small black box marked 4R7.'],
  reg: ['AMS1117. Takes 5 V of chaos, gives back 3.3 V of composure.', 'Find the part that keeps the voltage calm.'],
  name: ["That's my name. Don't wear it out.", 'The big letters are not glued down.'],
  life: ["Conway's Game of Life on an 8×8. It's alive.", 'Double-click the LED matrix.'],
  overclock: ['Overclocked. Warranty void.', 'Up, up, down, down...'],
  hire: ['Good instinct. Approved.', 'Type a four-letter word. A nice one.'],
  sudo: ['You are not in the sudoers file. This incident will be reported.', 'Ask for admin rights, terminal style.'],
  tour: ['Full tour. You now know more about me than LinkedIn does.', 'Visit every section.'],
  sheets: ["Every datasheet read. Most thorough reviewer I've had.", 'Read every datasheet.'],
  orb: ["You caught the tracer. It follows you around. It's not weird.", 'Catch the light that follows you.'],
  microscope: ['Microscope mode. Admire the solder joints.', 'Zoom all the way in.'],
  fid: ['Fiducial mark. Robots use these to find their way. You used one to find this.', 'Robots look for the shiny dots.'],
  touch: ['It literally says do not touch while shipping.', 'Read the silkscreen next to U1. Then ignore it.'],
};
const EGG_N = Object.keys(EGGS).length;
const found = new Set(store.get('eggs', []).filter((k) => EGGS[k]));
function eggCount() { const el = $('#eggs'); el.textContent = 'eggs ' + found.size + '/' + EGG_N; el.classList.toggle('some', found.size > 0); }
function egg(id, text) {
  const line = text || EGGS[id][0];
  if (!found.has(id)) {
    found.add(id); store.set('eggs', [...found]); eggCount();
    $('#eggs').classList.remove('flash'); void $('#eggs').offsetWidth; $('#eggs').classList.add('flash');
    SFX.chime(); orbSpin = 1;
    voice(line, { head: 'Easter egg ' + found.size + ' of ' + EGG_N + (found.size === EGG_N ? '. That is all of them.' : '') , ms: 5200 });
  } else voice(line, { ms: 3600 });
}
$('#eggs').addEventListener('click', () => {
  const left = Object.keys(EGGS).filter((k) => !found.has(k));
  if (!left.length) { voice('All ' + EGG_N + ' found. Go outside. Or hire me.', { ms: 4000 }); return; }
  const k = left[Math.floor(Math.random() * left.length)];
  voice(EGGS[k][1], { head: 'Hint · ' + left.length + ' left', ms: 4500 });
});

/* speech bubble, anchored to the tracer on the board or to its pop-out twin */
const bubble = { el: $('#bubble'), on: false, until: 0, anchor: 'orb', w: 0, h: 0 };
function voice(text, o = {}) {
  $('#bubbleHead').textContent = o.head || ''; $('#bubbleHead').hidden = !o.head;
  $('#bubbleText').textContent = text;
  bubble.anchor = o.anchor || (nudge.phase === 'parked' ? 'sprite' : 'orb');
  bubble.on = true; bubble.until = performance.now() + (o.ms || 4000);
  bubble.el.classList.add('on');
  bubble.w = bubble.el.offsetWidth; bubble.h = bubble.el.offsetHeight;
}
const _sp = new THREE.Vector3();
function orbScreen() {
  _sp.copy(orb.position).project(camera);
  return { x: (_sp.x + 1) / 2 * innerWidth, y: (1 - _sp.y) / 2 * innerHeight, on: _sp.z < 1 && Math.abs(_sp.x) < 1 && Math.abs(_sp.y) < 1 };
}
function placeBubble(now) {
  if (!bubble.on) return;
  if (now > bubble.until) { bubble.on = false; bubble.el.classList.remove('on'); return; }
  let x, y;
  if (dsOpen) { x = innerWidth / 2 - bubble.w / 2 - 12; y = innerHeight - 24; }
  else if (bubble.anchor === 'sprite' && nudge.phase !== 'idle') { x = nudge.x; y = nudge.y; }
  else { const p = orbScreen(); x = p.on && orb.visible ? p.x : innerWidth / 2; y = p.on && orb.visible ? p.y : innerHeight * 0.3; }
  const bx = clamp(x + 12, 10, innerWidth - bubble.w - 10), by = clamp(y - 16 - bubble.h, 64, innerHeight - bubble.h - 10);
  bubble.el.style.transform = `translate(${bx}px, ${by}px)`;
}

/* the datasheet nudge: the tracer hops off the board and perches on the button */
const NUDGE_LINES = ['Psst. Open me. The full story is in the datasheet.', 'This button has diagrams behind it. Real ones.', 'Datasheet. Numbers, notes, no fluff. Go on.'];
const nudge = { phase: 'idle', t: 0, x: 0, y: 0, fx: 0, fy: 0, tx: 0, ty: 0, n: 0, timer: 0 };
let orbAway = false, dsSeen = store.get('dsSeen', false);
function dsButton() { return $('#pc [data-ds]'); }
function scheduleNudge() {
  clearTimeout(nudge.timer);
  if (dsSeen || nudge.n >= 3) return;
  nudge.timer = setTimeout(() => {
    const b = dsButton(); if (!b || dsOpen || !panelOpen) return;
    if (nudge.phase !== 'idle') { nudge.fx = nudge.x; nudge.fy = nudge.y; }
    else {
      const p = orbScreen();
      nudge.fx = p.on ? p.x : innerWidth / 2; nudge.fy = p.on ? p.y : innerHeight / 2;
      nudge.x = nudge.fx; nudge.y = nudge.fy; orbAway = true;
      $('#sprite').classList.add('on');
    }
    nudge.phase = 'out'; nudge.t = 0; nudge.n++;
    nudge.line = NUDGE_LINES[(nudge.n - 1) % NUDGE_LINES.length];
  }, nudge.phase === 'idle' ? 1500 : 200);
}
function endNudge(into) {
  clearTimeout(nudge.timer);
  $('#pc .btn.nudge')?.classList.remove('nudge');
  if (nudge.phase === 'idle') return;
  if (into) { nudge.phase = 'idle'; $('#sprite').classList.remove('on'); orbAway = false; bubble.until = 0; return; }
  const p = orbScreen();
  nudge.fx = nudge.x; nudge.fy = nudge.y; nudge.tx = p.x; nudge.ty = p.y;
  nudge.phase = 'back'; nudge.t = 0; bubble.until = 0;
}
function stepNudge(dt) {
  if (nudge.phase === 'idle') return;
  const sp = $('#sprite');
  if (nudge.phase === 'out' || nudge.phase === 'parked') {
    const b = dsButton();
    if (!b || !panelOpen) { endNudge(false); return; }
    const r = b.getBoundingClientRect(); nudge.tx = r.right - 4; nudge.ty = r.top + 2;
  }
  if (nudge.phase === 'out' || nudge.phase === 'back') {
    nudge.t = Math.min(1, nudge.t + dt / (REDUCED ? 0.01 : 0.85));
    const k = ease(nudge.t), lift = Math.sin(Math.PI * k) * Math.min(160, Math.hypot(nudge.tx - nudge.fx, nudge.ty - nudge.fy) * 0.35);
    nudge.x = lerp(nudge.fx, nudge.tx, k); nudge.y = lerp(nudge.fy, nudge.ty, k) - lift;
    if (nudge.t >= 1) {
      if (nudge.phase === 'out') { nudge.phase = 'parked'; dsButton()?.classList.add('nudge'); voice(nudge.line, { anchor: 'sprite', ms: 7000 }); SFX.blip(); }
      else { nudge.phase = 'idle'; sp.classList.remove('on'); orbAway = false; }
    }
  } else { nudge.x = nudge.tx; nudge.y = nudge.ty + Math.sin(performance.now() / 260) * 3; }
  sp.style.transform = `translate(${nudge.x}px, ${nudge.y}px)`;
}

/* probing bare board: a ripple wherever you click */
const RIPPLES = [];
{
  const geo = new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2);
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.9), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    m.visible = false; scene.add(m); RIPPLES.push({ m, t: 1 });
  }
}
let probes = 0, rippleI = 0;
function probe(x, z) {
  if (Math.abs(x) > 63.5 || Math.abs(z) > 41.5) return;
  const R = RIPPLES[rippleI++ % RIPPLES.length]; R.t = 0; R.m.position.set(x, 0.07, z); R.m.visible = true;
  SFX.tick(); probes++;
  if (probes === 10) egg('probe');
}
function stepRipples(dt) {
  for (const R of RIPPLES) {
    if (R.t >= 1) continue;
    R.t = Math.min(1, R.t + dt / 0.75);
    R.m.scale.setScalar(0.3 + ease(R.t) * 5.5); R.m.material.opacity = (1 - R.t) * 0.9;
    if (R.t >= 1) R.m.visible = false;
  }
}

/* poking parts */
let hops = 0, hopT = 0, cpuClicks = [];
const wobbles = [];
function poke(o) {
  const k = o.userData.egg, d = o.userData.ed || {};
  if (k === 'letter') {
    const L = d.L; if (!L) return;
    if (!REDUCED) { if (L.t < L.delay) return; L.settled = false; L.vy = 15 + Math.random() * 6; L.y = Math.max(L.y, 0.1); wakeShadows(3); }
    SFX.tap();
    const now = performance.now(); if (now - hopT > 6000) hops = 0; hopT = now; hops++;
    if (hops === 5) egg('name');
  } else if (k === 'screw') {
    const S = d.S; if (S.target === 1) return;
    S.target = 1; S.t = 6; wakeShadows(8); SFX.ratchet();
    if (SCREWS.every((q) => q.target === 1)) { egg('screws'); SCREWS.forEach((q) => { q.t = 3.2; }); }
  } else if (k === 'pwr') reboot();
  else if (k === 'led') { d.L.flash = 0.6; SFX.tap(); }
  else if (k === 'cap') { wobbles.push({ m: d.m, t: 0, base: d.m.scale.clone() }); SFX.pop(); egg('cap'); }
  else if (k === 'inductor' || k === 'reg') { wobbles.push({ m: d.m, t: 0, base: d.m.scale.clone() }); SFX.tap(); egg(k); }
  else if (k === 'xtal') {
    wobbles.push({ m: d.m, t: 0, base: d.m.scale.clone() }); SFX.tap();
    const n = (4 - new Date().getDay() + 7) % 7;
    egg('xtal', n === 0 ? "16 MHz crystal. It's Thursday. Ship something." : `16 MHz crystal. Keeps time. ${n} day${n > 1 ? 's' : ''} until Thursday, which is ship day.`);
  } else if (k === 'fid') { SFX.tap(); egg('fid'); }
  else if (k === 'orb') { orbSpin = 1; SFX.blip(); egg('orb'); }
}
function touchCount() {
  const now = performance.now();
  cpuClicks = cpuClicks.filter((t) => now - t < 3000); cpuClicks.push(now);
  if (cpuClicks.length >= 5) { cpuClicks = []; egg('touch'); }
}
function stepParts(dt) {
  for (let i = wobbles.length - 1; i >= 0; i--) {
    const w = wobbles[i]; w.t += dt;
    const s = 1 + Math.sin(w.t * 26) * 0.12 * Math.max(0, 1 - w.t / 0.45);
    w.m.scale.set(w.base.x * (2 - s), w.base.y * s, w.base.z * (2 - s));
    if (w.t > 0.45) { w.m.scale.copy(w.base); wobbles.splice(i, 1); }
  }
  for (const S of SCREWS) {
    if (S.target === 1) { S.t -= dt; if (S.t <= 0) { S.target = 0; wakeShadows(2); SFX.ratchet(); } }
    S.out = damp(S.out, S.target, 5, dt);
    S.g.rotation.y = -S.out * Math.PI * 6; S.g.position.y = 0.3 + S.out * 1.3;
  }
}

/* power cycling */
function reboot() {
  if (state.off) return;
  state.off = true; SFX.down(); wakeShadows(4);
  tft.boot = 0; tft.final = false; drawScreen();
  setTimeout(() => { state.off = false; SFX.up(); egg('reboot'); }, 1500);
}

/* Game of Life on the 8x8 matrix */
const life = { on: false, acc: 0, left: 0, g: new Uint8Array(64) };
function startLife() {
  life.g.fill(0);
  [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]].forEach(([x, y]) => { life.g[y * 8 + x] = 1; });
  for (let i = 0; i < 9; i++) life.g[(Math.random() * 64) | 0] = 1;
  life.on = true; life.acc = 0; life.left = 14; egg('life');
}
function stepLife(dt) {
  if (!life.on) return;
  life.left -= dt; life.acc += dt;
  if (life.acc < 0.24) return;
  life.acc = 0;
  const n = new Uint8Array(64);
  let alive = 0;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let c = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) c += life.g[((y + dy + 8) % 8) * 8 + ((x + dx + 8) % 8)];
    const v = life.g[y * 8 + x] ? (c === 2 || c === 3) : c === 3;
    n[y * 8 + x] = v ? 1 : 0; alive += v ? 1 : 0;
  }
  life.g = n;
  if (!alive || life.left <= 0) life.on = false;
}

/* Konami code and typed words */
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
let keys = [], typed = '';
addEventListener('keydown', (e) => {
  const k = (e.key || '').toLowerCase();
  keys = keys.concat(k).slice(-KONAMI.length);
  if (keys.join() === KONAMI.join()) { keys = []; state.boost = 10; SFX.up(); egg('overclock'); }
  if (k.length === 1 && /[a-z]/.test(k) && !e.metaKey && !e.ctrlKey) {
    typed = (typed + k).slice(-12);
    if (typed.endsWith('hire')) { typed = ''; openItem('next'); egg('hire'); }
    else if (typed.endsWith('sudo')) { typed = ''; egg('sudo'); }
  }
});

/* tour, datasheets, zoom */
const visited = new Set(), dsOpened = new Set();
function noteVisit(sec) {
  if (!sec || sec === 'overview') return;
  visited.add(sec);
  if (['work', 'domain', 'timeline', 'person'].every((x) => visited.has(x))) egg('tour');
}
let microT = 0;
function stepZoom(dt) {
  if (flight || found.has('microscope')) return;
  microT = camera.position.distanceTo(controls.target) <= controls.minDistance + 0.6 ? microT + dt : 0;
  if (microT > 0.6) egg('microscope');
}

/* shadows sleep after the intro; wake them while something moves */
let shadowWake = 0;
function wakeShadows(sec) { if (!perf.shadowsFrozen) return; renderer.shadowMap.autoUpdate = true; shadowWake = Math.max(shadowWake, sec); }
function stepShadows(dt) { if (shadowWake <= 0) return; shadowWake -= dt; if (shadowWake <= 0) { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; } }

/* idle: the tracer goes and points at something you have not opened */
const explored = new Set();
let lastInput = performance.now(), idleSaid = 0, orbTarget = null, orbSpin = 0;
['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart'].forEach((t) => addEventListener(t, () => { lastInput = performance.now(); orbTarget = null; }, { passive: true }));
function stepIdle(now) {
  if (panelOpen || dsOpen || flight || !state.powerOn || now - lastInput < 30000 || now - idleSaid < 45000) return;
  idleSaid = now;
  const next = PROJECTS.find((p) => !explored.has(p.id));
  const it = ITEMS.get(next ? next.id : 'next');
  orbTarget = it.obj.position;
  voice(next ? `Unreviewed: ${next.name}.` : 'All reviewed. That empty slot at the end of the timeline is for your team.', { ms: 6000 });
}

/* little reactions */
$('#snd').addEventListener('click', () => voice(SFX.on ? 'Sound on. Beep.' : 'Muted. I will speak only in LEDs now.', { ms: 2600 }));
let copied = false;
addEventListener('copy', () => { if (!copied) { copied = true; voice('Copying my homework? Go ahead, it is open source. Mostly.', { ms: 3600 }); } });
let hiddenAt = 0, welcomed = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = performance.now();
  else if (!welcomed && hiddenAt && performance.now() - hiddenAt > 20000) { welcomed = true; voice('You came back. The board noticed.', { ms: 3200 }); }
});
function greet() {
  const h = new Date().getHours(), first = !store.get('visited', false);
  store.set('visited', true);
  const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (h < 5) voice(`It's ${time} and you're reading a portfolio. Respect.`, { ms: 5000 });
  else if (first) voice("Hi. I'm the tracer, and I review things. Click any chip and I'll follow.", { ms: 5000 });
  else voice(found.size ? `Welcome back. ${found.size} of ${EGG_N} eggs found so far.` : 'Welcome back. There are eggs on this board, you know.', { ms: 4500 });
}
console.log('%cTHE BOARD%c\nHi, fellow developer. The source is readable on purpose.\nThere are ' + EGG_N + ' easter eggs. Start by typing "hire" anywhere on the page.',
  'font: 900 22px "Big Shoulders Display", sans-serif; color: #d1a95c', 'font: 12px "JetBrains Mono", monospace; color: #999');

/* keyboard / screen reader list */
function buildA11y() {
  const list = $('#a11y-list'), add = (id, text) => { const b = document.createElement('button'); b.textContent = text; b.addEventListener('click', () => openItem(id)); b.addEventListener('focus', () => openItem(id)); list.appendChild(b); };
  PROJECTS.forEach((p) => add(p.id, 'Project: ' + p.name + '. ' + (DATASHEETS[p.id] ? DATASHEETS[p.id].summary : p.blurb)));
  DOMAIN.forEach((d) => add(d.id, 'Skill area: ' + d.name + ', ' + d.tools));
  TIMELINE.forEach((t) => add(t.id, (t.period || t.year) + ': ' + (t.role || t.what) + ', ' + t.org + (t.text ? '. ' + t.text : '')));
  DS_IDS.forEach((id) => { const b = document.createElement('button'); b.textContent = 'Datasheet: ' + DATASHEETS[id].name; b.addEventListener('click', () => openDatasheet(id)); list.appendChild(b); });
  add('person', 'About Covenant Adeogo');
}

/* ─────────────────────────────────────────────
   15. INTRO + LOOP
───────────────────────────────────────────── */
const state = { t: 0, power: REDUCED ? 1 : 0, powerOn: REDUCED, introDone: false, settled: 0, off: false, boost: 0 };
function startView() {
  const v = narrow() ? frame([[-40, 40, -38, -31, 9.5], [-12, 12, -26, 2, 2]], { polar: 0.9, vBias: 0.3 }) : frame(SECTIONS.overview.box, SECTIONS.overview);
  controls.target.copy(v.T).setY(0); camera.position.copy(v.P);
  controls.update();
}
function updateLetters(dt) {
  for (const L of LETTERS) {
    if (REDUCED) { L.g.position.y = 0.08; L.settled = true; L.settleAt = -10; continue; }
    L.t += dt; if (L.t < L.delay) { L.g.position.y = 60; continue; }
    if (L.settled) { const age = L.t - L.settleAt; L.g.rotation.z = Math.sin(age * 11 + L.i) * Math.max(0, 0.035 - age * 0.012); continue; }
    if (L.y > 50) L.y = 34 + L.i * 0.4;
    L.vy -= 62 * dt; L.y += L.vy * dt;
    L.g.rotation.z = Math.sin(L.t * 7 + L.i) * 0.06;
    if (L.y <= 0.08) {
      L.y = 0.08; L.vy = -L.vy * 0.24;
      if (Math.abs(L.vy) > 3) SFX.thud();
      if (Math.abs(L.vy) < 1.4) { L.settled = true; L.settleAt = L.t; state.settled++; }
    }
    L.g.position.y = L.y;
  }
}
function updateItems(dt, t) {
  for (const it of ITEMS.values()) {
    const target = (hovered === it ? 0.55 : 0) + (current === it ? 0.3 : 0);
    it.lift = damp(it.lift, target, 10, dt);
    it.obj.position.y = it.baseY + it.lift;
    const g = Math.max(hovered === it ? 1 : 0, current === it ? 0.85 : 0);
    for (const N of it.nets) N.glowT = Math.max(N.glowT, g);
  }
  const ob = Math.min(1, state.boost);
  for (const N of NETS) { N.glow = damp(N.glow, Math.max(N.glowT, ob * 0.7), 6, dt); N.mat.emissiveIntensity = N.glow * 0.2 * state.power; N.glowT = 0; }
  if (GHOST.mesh) {
    GHOST.o = damp(GHOST.o, current && current.id === 'next' ? 0.62 : 0, 4, dt);
    GHOST.mats.forEach((m) => { m.opacity = GHOST.o; }); GHOST.mesh.visible = GHOST.o > 0.01; GHOST.mesh.position.y = 0.36 + GHOST.o * 0.8;
  }
  if (matrix && (state.power > 0.75 || state.off)) {
    const c = new THREE.Color();
    for (let i = 0; i < 64; i++) {
      const col = i % 8, row = Math.floor(i / 8);
      const blk = col <= 1 ? 0 : col >= 3 && col <= 4 ? 1 : col >= 6 ? 2 : -1;
      let v = 0.04;
      if (life.on) v = life.g[i] ? 1.7 : 0.03;
      else if (blk >= 0 && row >= 3 && row <= 4) v = 0.12 + 1.6 * Math.max(0, Math.sin(t * 4.2 - blk * 0.9)) ** 3;
      v *= state.power;
      matrix.setColorAt(i, c.setRGB(v * 1.7, v * 0.95, v * 0.36));
    }
    matrix.instanceColor.needsUpdate = true;
  }
  for (const L of LEDS) {
    let v = state.power > 0.12 ? 1 : 0;
    if (L.hz) v *= 0.25 + 0.75 * (Math.sin(t * L.hz * (state.boost > 0 ? 4 : 1) * 6.28 + L.phase) > 0.2 ? 1 : 0);
    if (L.flash > 0) { L.flash -= dt; v *= Math.sin(L.flash * 40) > 0 ? 1.4 : 0; }
    L.mat.color.copy(L.color).multiplyScalar(v * 2.2);
  }
}
function updateOrb(dt, t) {
  const o = orb, u = o.userData;
  o.visible = u.spawned && state.power >= 0.2 && !orbAway;
  if (state.power < 0.2) return;
  if (!u.spawned) { u.spawned = true; o.visible = !orbAway; u.x = USB_P.x; u.z = USB_P.y; }
  let tx, tz;
  const recent = pointer.active && performance.now() - pointer.t < 2600 && !TOUCH;
  if (orbTarget) { tx = orbTarget.x + Math.cos(t * 2) * 3; tz = orbTarget.z + Math.sin(t * 2) * 2.2; }
  else if (recent) { tx = pointer.gx; tz = pointer.gz; }
  else {
    const it = current || hovered;
    if (it) { const p = it.obj.position; tx = p.x + Math.cos(t * 1.3) * 5; tz = p.z + Math.sin(t * 1.3) * 3.5; }
    else { const tg = controls.target; tx = tg.x + Math.cos(t * 0.42) * 14; tz = tg.z + Math.sin(t * 0.61) * 9; }
  }
  tx = clamp(tx, -62, 62); tz = clamp(tz, -40, 40);
  u.vx += ((tx - u.x) * 7.5 + Math.sin(t * 2.1) * 2.2) * dt; u.vz += ((tz - u.z) * 7.5 + Math.cos(t * 1.6) * 2.2) * dt;
  u.vx *= Math.exp(-3.1 * dt); u.vz *= Math.exp(-3.1 * dt);
  u.x += u.vx * dt; u.z += u.vz * dt;
  if (orbSpin > 0) orbSpin = Math.max(0, orbSpin - dt * 0.9);
  o.position.set(u.x + Math.cos(t * 14) * orbSpin * 2.2, 4.2 + Math.sin(t * 2.4) * 0.35 + Math.sin(Math.PI * orbSpin) * 2.4, u.z + Math.sin(t * 14) * orbSpin * 2.2);
  o.scale.setScalar(clamp(camera.position.distanceTo(o.position) / 90, 0.42, 1));
  u.light.intensity = damp(u.light.intensity, 18 * sstep(0.2, 0.6, state.power), 3, dt);
}
const perf = { t: 0, n: 0, acc: 0, done: false, shadowsFrozen: false };
function degrade(hard) {
  renderer.setPixelRatio(1);
  if (composer) { composer.setPixelRatio(1); composer.setSize(innerWidth, innerHeight); }
  if (hard && composer) { composer.dispose(); composer = null; }
}
function watchPerf(raw) {
  if (perf.done || !state.powerOn) return;
  perf.t += raw; if (perf.t < 1.2) return;
  perf.acc += raw; perf.n++;
  if (perf.n >= 90) { const avg = perf.acc / perf.n; if (avg > 1 / 38) degrade(avg > 1 / 24); perf.done = true; }
}
function loop(now) {
  const raw = (now - (loop.last || now)) / 1000;
  const dt = Math.min(window.__dtCap || 0.05, raw); loop.last = now;
  watchPerf(raw);
  if (!perf.shadowsFrozen && state.power >= 1 && LETTERS.every((L) => L.settled && L.t - L.settleAt > 3.5)) { perf.shadowsFrozen = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; }
  state.t += dt;
  updateLetters(dt);
  if (!state.powerOn && (state.settled >= LETTERS.length || state.t > 4.2)) { state.powerOn = true; powerOn(); }
  if (state.off) state.power = Math.max(0, state.power - dt * 3);
  else if (state.powerOn) state.power = Math.min(1, state.power + dt / 1.8);
  if (state.boost > 0) state.boost = Math.max(0, state.boost - dt);
  if (state.power > 0.55 && tft.boot < 1 && !state.off) tft.boot = Math.min(1, tft.boot + dt / 1.1);
  if (tft.develop < tft.target) tft.develop = REDUCED ? tft.target : Math.min(tft.target, tft.develop + dt / 1.6);
  if (tft.boot > 0 && (tft.boot < 1 || (tft.develop > 0 && tft.develop < 1))) drawScreen();
  else if (tft.boot >= 1 && !tft.final) { drawScreen(); if (tft.develop >= 1) tft.final = true; }
  stepFlight(dt);
  controls.update();
  controls.target.x = clamp(controls.target.x, -66, 66); controls.target.z = clamp(controls.target.z, -46, 46); controls.target.y = 0;
  updateItems(dt, state.t);
  updatePulses(dt, state.power);
  updateOrb(dt, state.t);
  stepRipples(dt); stepParts(dt); stepLife(dt); stepZoom(dt); stepShadows(dt); stepNudge(dt); stepIdle(now); placeBubble(now);
  loop.f = (loop.f || 0) + 1;
  const covered = dsOpen && loop.f % (narrow() ? 12 : 2) !== 0;
  if (!covered) { if (composer) composer.render(); else renderer.render(scene, camera); }
  requestAnimationFrame(loop);
}
function powerOn() {
  document.body.classList.add('ready');
  const h = location.hash.slice(1);
  setTimeout(() => {
    if (h.startsWith('ds-') && DATASHEETS[h.slice(3)]) openDatasheet(h.slice(3));
    else if (h && ITEMS.has(h)) openItem(h);
    else if (h && SECTIONS[h]) goSection(h);
    else if (narrow()) goSection('work');
    else say(SECTIONS.overview.line);
  }, REDUCED ? 0 : 900);
  eggCount();
  setTimeout(greet, REDUCED ? 600 : 3200);
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
  if (composer) composer.setSize(innerWidth, innerHeight);
  if (pulsePts) pulsePts.material.uniforms.uScale.value = innerHeight * 0.5;
});

/* ─────────────────────────────────────────────
   16. BOOT
───────────────────────────────────────────── */
async function boot() {
  setLoad(0.15, 'Loading fonts');
  try {
    await Promise.race([
      Promise.all(['900 64px "Big Shoulders Display"', '400 32px "JetBrains Mono"', 'italic 300 32px "Fraunces"'].map((f) => document.fonts.load(f))),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch (e) { /* fallback fonts are fine */ }
  setLoad(0.35, 'Placing parts'); await tick();
  layout();
  buildDesk();
  setLoad(0.6, 'Routing traces'); await tick();
  paintBoard();
  boardMat.map = toTex(bc); boardMat.needsUpdate = true;
  buildVias(); buildPassives(); buildPulses(); buildA11y();
  setLoad(0.8, 'Developing photo'); await tick();
  await preparePhoto();
  setLoad(1, 'Power on');
  startView();
  renderer.compile(scene, camera);
  $('#load').classList.add('done');
  if (REDUCED) { tft.boot = 1; powerOn(); }
  requestAnimationFrame(loop);
}
boot().catch((e) => { console.error(e); $('#lmsg').textContent = 'Something shorted: ' + (e && e.message || e); });
window.__board = { ITEMS, openItem, goSection, closePanel, state, camera, controls, frame, flyView, SECTIONS, poke, egg, probe, startLife, reboot, EGG_PICK, orb };
