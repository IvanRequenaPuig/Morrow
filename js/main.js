/**
 * Morrow · Cover / Loader
 * Autor: Ivan Requena Puig
 *
 * La página principal de Morrow vive en el CDN de Higgsfield.
 * Esta portada se mantiene visible hasta que la página cargada
 * en el iframe inferior ha dibujado sus primeros frames.
 * Si no hay GPU hardware (WebGL software o inexistente),
 * la portada no se desvanece sola: ofrece un botón en su lugar.
 */

const SITE = 'https://d2ol7oe51mr4n9.cloudfront.net/user_3J67H3vgQ355aUFRZ9ODVdI77wt/f5ecfec3-5465-4d30-ac8c-a0f1a0d9f1b1.html';

// Cada placa: [src, w, h, centro anillo x/y, radio anillo, base inferior] (fracciones de su altura)
const P = {
  wide: [
    'https://d2ol7oe51mr4n9.cloudfront.net/user_3J67H3vgQ355aUFRZ9ODVdI77wt/7c7053ca-b9ba-4a1a-8583-d4962458d152.webp',
    2560, 1440, .706, .545, .265, .86
  ],
  std: [
    'https://d2ol7oe51mr4n9.cloudfront.net/user_3J67H3vgQ355aUFRZ9ODVdI77wt/38cfcfe7-7d96-445a-9276-7260f5d4fc6c.webp',
    2048, 1536, .716, .557, .258, .86
  ],
  tall: [
    'https://d2ol7oe51mr4n9.cloudfront.net/user_3J67H3vgQ355aUFRZ9ODVdI77wt/b5863207-b065-43ba-9ded-b69194ba933f.webp',
    1170, 2080, .498, .308, .1675, .513
  ]
};

const $ = i => document.getElementById(i);
const cv = $('cover');
const im = $('plate');
const ty = $('type');
const wd = ty.querySelector('.wd');
const msg = ty.querySelector('.msg');
const btn = ty.querySelector('.go');

const cl = (v, a, b) => Math.min(b, Math.max(a, v));
const U = u => ty.style.setProperty('--u', u + 'px');

im.onload = () => im.classList.add('on');

/**
 * Calcula y aplica el layout de la imagen de fondo y del tipografía
 * según orientación (landscape / portrait) y tamaño de ventana.
 */
function lay() {
  const W = innerWidth;
  const H = innerHeight;
  if (W < 4 || H < 4) return;

  const a = W / H;
  const land = a >= 1;
  const k = land ? (a >= 1.55 ? 'wide' : 'std') : 'tall';
  const [src, w0, h0, cx, cy, r, bb] = P[k];

  if (im.dataset.k !== k) {
    im.dataset.k = k;
    im.classList.remove('on');
    im.src = src;
  }

  cv.className = land ? 'land' : 'port';

  const s = Math.max(W / w0, H / h0);
  const pw = w0 * s;
  const ph = h0 * s;
  const ox = cl((land ? .7 : .5) * W - cx * pw, W - pw, 0);
  const oy = cl((land ? cy : .33) * H - cy * ph, H - ph, 0);

  Object.assign(im.style, {
    width: pw + 'px',
    height: ph + 'px',
    transform: `translate(${ox}px, ${oy}px)`
  });

  const rx = ox + cx * pw;
  const ry = oy + cy * ph;
  const rr = r * ph;
  const base = oy + bb * ph;

  let u, x, y, b;

  if (land) {
    u = .17 * H;
    U(u);
    const kw = ty.getBoundingClientRect().width / u;
    const ringL = rx - rr * 1.08;
    const gap = .045 * W;
    x = cl(.4 * (ringL - kw * u), .065 * W, .12 * W);
    if (x + kw * u > ringL - gap) {
      x = .065 * W;
      u = Math.max(40, (ringL - gap - x) / kw);
      U(u);
    }
    y = Math.max(.06 * H, ry - 1.353 * u);
  } else {
    u = Math.min(.25 * W, .105 * H);
    U(u);
    const kw = wd.getBoundingClientRect().width / u;
    if (kw * u > .86 * W) {
      u = .86 * W / kw;
      U(u);
    }
    b = ty.getBoundingClientRect();
    y = base + Math.max(.03 * H, (H - base - b.height) * .42);
    if (y + b.height > .95 * H) {
      u *= Math.max(.6, (.95 * H - y) / b.height);
      U(u);
      b = ty.getBoundingClientRect();
    }
    x = (W - b.width) / 2;
  }

  ty.style.transform = `translate(${x}px, ${y}px)`;
}

lay();
addEventListener('resize', lay);

/**
 * Detección de renderizado software (SwiftShader, llvmpipe, etc.).
 * Si no hay GPU real, se muestra botón manual en lugar de fade automático.
 */
const SOFT = (() => {
  try {
    const g = document.createElement('canvas').getContext('webgl2') ||
              document.createElement('canvas').getContext('webgl');
    if (!g) return 1;
    const d = g.getExtension('WEBGL_debug_renderer_info');
    const r = d ? String(g.getParameter(d.UNMASKED_RENDERER_WEBGL)) : '';
    const x = g.getExtension('WEBGL_lose_context');
    x && x.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r) ? 1 : 0;
  } catch (e) {
    return 1;
  }
})();

let f, ok = 0, shown = 0, gone = 0, due = 0;

const reveal = () => {
  if (gone) return;
  gone = 1;
  cv.classList.add('gone');
  f && f.focus();
  setTimeout(() => cv.remove(), 1400);
};

/**
 * La portada se mantiene al menos 1.5 s una vez dibujada,
 * para que se lea como tarjeta de título incluso en cargas rápidas.
 */
const go = () => {
  if (!ok || !shown || gone || due || location.hash === '#cover') return;
  if (SOFT) {
    btn.hidden = false;
    lay();
    return;
  }
  due = 1;
  setTimeout(reveal, Math.max(0, shown + 1500 - performance.now()));
};

btn.onclick = reveal;

// Carga de fuentes con timeout de seguridad
(document.fonts
  ? Promise.race([
      Promise.all([
        '300 100px Geist',
        '400 40px Geist',
        '500 12px "Geist Mono"'
      ].map(f => document.fonts.load(f))),
      new Promise(z => setTimeout(z, 2500))
    ])
  : Promise.resolve()
).then(() => {
  lay();
  ty.classList.add('on');
  shown = performance.now() + 350;
  go();
});

// Mensaje desde el iframe cuando la experiencia está lista
addEventListener('message', e => {
  if (!ok && f && e.source === f.contentWindow && e.data && e.data.morrow === 'ready') {
    ok = 1;
    go();
  }
});

addEventListener('pointerdown', () => f && f.focus());

const loaded = new Promise(z =>
  document.readyState === 'complete'
    ? z()
    : addEventListener('load', () => setTimeout(z, 120), { once: true })
);

(async () => {
  try {
    let r;
    for (let i = 0; i < 3; i++) {
      try {
        r = await fetch(SITE);
        if (r.ok) break;
      } catch (e) {
        if (i === 2) throw e;
      }
      await new Promise(z => setTimeout(z, 800 * (i + 1)));
    }
    if (!r.ok) throw new Error('HTTP ' + r.status);

    const page = await r.text();
    await loaded;

    f = document.createElement('iframe');
    f.id = 'site';
    f.name = 'morrow-cover';
    f.title = 'Morrow';
    f.allow = 'autoplay; fullscreen';
    f.srcdoc = page;

    document.body.insertBefore(f, cv);

    setTimeout(() => {
      if (!ok) {
        msg.textContent = 'Sigue en camino. En una conexión lenta puede tardar un minuto.';
      }
    }, 20000);
  } catch (e) {
    msg.textContent = 'Morrow no pudo cargar (' + e.message + '). Por favor, recarga la página.';
  }
})();
