"use strict";
/* ========== helpers ========== */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const img = (src, alt = "") =>
  src
    ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.classList.add('missing')">`
    : "";
const link = (url, label, cls = "btn") =>
  url
    ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`
    : "";
const fmtDate = (d) => {
  const x = new Date(d);
  return isNaN(x)
    ? esc(d)
    : x.toLocaleDateString("en", { year: "numeric", month: "short" });
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = matchMedia("(max-width: 900px)").matches;
const levels = { beginner: 1, intermediate: 2, advanced: 4, expert: 5 };
let C = {};

/* ========== content ========== */
async function loadPortfolioContent() {
  const res = await fetch("content.json", { cache: "no-cache" });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

function renderNav() {
  $("#navLogo").textContent = C.site.logo;
  $("#navLinks").innerHTML = (C.nav || [])
    .map((n) => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`)
    .join("");
  document.title = `${C.site.name} — ${C.site.title}`;
}

function renderHero() {
  const h = C.hero;
  $("#heroEyebrow").textContent = h.eyebrow;
  $("#heroTitle").innerHTML = esc(h.heading).replace(/\n/g, "<br>");
  $("#heroDesc").textContent = h.description;
  $("#heroPrimary").textContent = h.primaryButton;
  $("#heroSecondary").textContent = h.secondaryButton;
  [
    ["#heroPrimary", h.primaryUrl || "#about"],
    ["#heroSecondary", h.secondaryUrl || "#projects"],
  ].forEach(([sel, url]) => {
    const a = $(sel);
    a.href = url;
    if (/^https?:/.test(url)) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
  });
}

function renderAbout() {
  const a = C.about;
  $("#about").dataset.kanji = "道";
  $("#about").innerHTML = `
  <div class="about-grid">
    <div data-reveal class="portrait" id="portrait">${img(a.image, a.imageAlt || a.name)}</div>
    <div>
      <p class="label" data-reveal>${esc(a.role)}</p>
      <h2 id="aboutTitle" data-reveal>${esc(a.heading)}</h2>
      <p data-reveal><strong>${esc(a.name)}</strong> — ${esc(a.intro)}</p>
      <p data-reveal>${esc(a.description)}</p>
      <div class="meta" data-reveal><span>📍 ${esc(a.location)}</span><span>Focus: ${esc(a.currentFocus)}</span></div>
      <blockquote data-reveal>${esc(a.philosophy)}</blockquote>
      <div class="stats" data-reveal>${(a.statistics || []).map((s) => `<div><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join("")}</div>
      <ul class="tags" data-reveal>${(a.interests || []).map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
      <ol class="timeline">${(a.timeline || []).map((t) => `<li data-reveal><time>${esc(t.year)}</time><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`).join("")}</ol>
    </div>
  </div>`;
}

function renderTools() {
  const t = C.tools,
    groups = {};
  (t.items || []).forEach((i) =>
    (groups[i.category || "Other Technologies"] ||= []).push(i),
  );
  $("#arsenal").dataset.kanji = "武";
  $("#arsenal").innerHTML =
    `<p class="label" data-reveal>The Warrior's Arsenal</p><h2 id="toolsTitle" data-reveal>${esc(t.heading)}</h2>
  <p class="lead" data-reveal style="margin:-1rem 0 3rem">${esc(t.intro)}</p><div class="cats">` +
    Object.entries(groups)
      .map(
        ([cat, items]) =>
          `<div class="cat" data-reveal><h3>${esc(cat)}</h3><div class="tool-row">${items
            .map((i) => {
              const n = levels[String(i.level || "").toLowerCase()] || 0;
              return `<div class="tool" tabindex="0"><div class="tool-head"><span class="tool-ico">${i.icon ? img(i.icon, "") : esc(i.name[0])}</span><strong>${esc(i.name)}</strong></div>
      ${n ? `<div class="pips" role="img" aria-label="Skill level: ${esc(i.level)}">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</div><div class="tool-lvl">${esc(i.level)}</div>` : ""}
      ${i.description ? `<p>${esc(i.description)}</p>` : ""}</div>`;
            })
            .join("")}</div></div>`,
      )
      .join("") +
    "</div>";
}

function renderProjects() {
  const p = C.projects,
    all = p.items || [];
  const feat = all.filter((x) => x.featured),
    rest = all.filter((x) => !x.featured);
  const card = (x, i) => `<article class="project" data-reveal>
    <div class="shot" data-n="${String(i + 1).padStart(2, "0")}">${img(x.image, x.title + " preview")}</div>
    <div><p class="label">${esc(x.category)}${x.featured ? ' · <span class="badge">Featured</span>' : ""}</p>
    <h3>${esc(x.title)}</h3><p>${esc(x.description)}</p><p style="color:var(--grey)">${esc(x.fullDescription || "")}</p>
    <ul class="tags">${(x.technologies || []).map((k) => `<li>${esc(k)}</li>`).join("")}</ul>
    <div class="row">${link(x.liveUrl, "View Project", "btn btn-solid")}${link(x.githubUrl, "View Source Code")}</div></div></article>`;
  $("#projects").dataset.kanji = "戦";
  $("#projects").innerHTML =
    `<p class="label" data-reveal>Battles Worth Remembering</p><h2 id="projTitle" data-reveal>${esc(p.heading)}</h2>
  ${feat.map(card).join("")}${rest.length ? `<div class="more"><h3 data-reveal>${esc(p.moreHeading || "More")}</h3>${rest.map((x, i) => card(x, feat.length + i)).join("")}</div>` : ""}`;
}

function renderBlogs() {
  const b = C.blogs;
  const post = (x) => {
    const tag = x.url ? "a" : "div",
      href = x.url
        ? ` href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"`
        : "";
    return `<${tag} class="post" data-reveal${href}><div class="thumb">${img(x.image, "")}</div>
    <div><small>${[esc(x.category), fmtDate(x.date), esc(x.readingTime)].filter(Boolean).join(" · ")}</small><h3>${esc(x.title)}</h3><p>${esc(x.excerpt)}</p>
    ${x.url ? "<small>Read Article →</small>" : ""}</div><span class="arrow" aria-hidden="true">→</span></${tag}>`;
  };
  $("#journal").dataset.kanji = "筆";
  $("#journal").innerHTML =
    `<p class="label" data-reveal>Thoughts from the Journey</p><h2 id="blogTitle" data-reveal>${esc(b.heading)}</h2>
  <div class="posts">${(b.items || []).map(post).join("")}</div>${link(b.viewAllUrl, b.viewAllLabel || "View All Articles", "btn view-all")}`;
}

function renderCertifications() {
  const c = C.certifications;
  $("#certifications").dataset.kanji = "証";
  $("#certifications").innerHTML =
    `<p class="label" data-reveal>Proof of Discipline</p><h2 id="certTitle" data-reveal>${esc(c.heading)}</h2>
  <div class="certs">${(c.items || [])
    .map(
      (x) => `<article class="cert" data-reveal>
    ${x.image ? `<div class="cert-img">${img(x.image, x.title + " certificate")}</div>` : ""}
    <small>${esc(x.organization)} · ${fmtDate(x.date)}</small><h3>${esc(x.title)}</h3>
    ${x.credentialId ? `<small>ID: ${esc(x.credentialId)}</small>` : ""}
    ${link(x.credentialUrl || "", c.viewLabel || "View Certificate")}</article>`,
    )
    .join("")}</div>`;
}

function renderContact() {
  const c = C.contact;
  $("#contact").innerHTML =
    `<p class="label" data-reveal>The Next Chapter</p><h2 id="contactTitle" data-reveal>${esc(c.heading)}</h2>
  <p class="lead" data-reveal>${esc(c.description)}</p>
  <div class="contact-grid"><form id="contactForm" novalidate data-reveal>
    ${[
      ["name", "Name", "text", true],
      ["email", "Email", "email", true],
      ["phone", "Phone (optional)", "tel", false],
    ]
      .map(
        ([n, l, t, req]) =>
          `<div class="field"><label for="f-${n}">${l}</label><input id="f-${n}" name="${n}" type="${t}"${req ? " required" : ""} autocomplete="${n === "name" ? "name" : n === "email" ? "email" : "tel"}"><div class="err" id="e-${n}" aria-live="polite"></div></div>`,
      )
      .join("")}
    <div class="field"><label for="f-message">Message</label><textarea id="f-message" name="message" rows="5" required minlength="10"></textarea><div class="err" id="e-message" aria-live="polite"></div></div>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn btn-solid" type="submit">Send Message</button><div id="formStatus" role="status" aria-live="polite"></div></form>
  <ul class="info" data-reveal>
    <li><span class="label">Email</span><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>
    ${c.phone ? `<li><span class="label">Phone</span><a href="tel:${esc(c.phone.replace(/[^+\d]/g, ""))}">${esc(c.phone)}</a></li>` : ""}
    <li><span class="label">Location</span>${esc(c.location)}</li>
    ${(c.socials || []).map((s) => `<li><span class="label">${esc(s.label)}</span><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.url.replace(/^https?:\/\/(www\.)?/, ""))}</a></li>`).join("")}</ul></div>`;
}

function renderFooter() {
  const s = C.site;
  $("#footer").innerHTML =
    `<div class="mon" aria-hidden="true">${esc(s.logo)}</div><p>${esc(s.name)} — ${esc(C.footer.tagline)}</p>
  <svg class="torii" width="64" height="48" viewBox="0 0 64 48" fill="none" stroke="#c49a59" stroke-width="3" aria-hidden="true"><path d="M2 8h60M8 16h48M14 8v36M50 8v36"/></svg>
  <nav aria-label="Footer"><ul>${(C.nav || []).map((n) => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join("")}</ul></nav>
  <div class="socials">${(C.contact.socials || []).map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.label)}</a>`).join("")}</div>
  <button class="top" id="toTop" aria-label="Back to top">↑</button>
  <p class="copy">© ${new Date().getFullYear()} ${esc(s.copyright)}</p>${C.hero.modelCredit ? `<p class="copy">${esc(C.hero.modelCredit)}</p>` : ""}`;
  $("#toTop").addEventListener("click", () =>
    scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }),
  );
}

/* ========== navigation ========== */
function initializeNavigation() {
  const nav = $("#nav"),
    burger = $("#burger"),
    menu = $("nav", nav);
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 40);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });
  const close = () => {
    menu.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  };
  burger.addEventListener("click", () => {
    const o = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", o);
  });
  menu.addEventListener("click", (e) => e.target.closest("a") && close());
  addEventListener("keydown", (e) => e.key === "Escape" && close());
  const links = [...document.querySelectorAll("#navLinks a")];
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting)
          links.forEach((a) =>
            a.classList.toggle(
              "active",
              a.getAttribute("href") === "#" + e.target.id,
            ),
          );
      }),
    { rootMargin: "-45% 0px -50% 0px" },
  );
  document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
}

/* ========== contact form ========== */
function initializeContactForm() {
  const form = $("#contactForm");
  if (!form) return;
  const status = $("#formStatus");
  const say = (msg, err) => {
    status.innerHTML = `<div class="status ${err ? "error" : ""}">${msg}</div>`;
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    let ok = true;
    const rules = {
      name: (v) => (v.trim() ? "" : "Please enter your name."),
      email: (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
          ? ""
          : "Please enter a valid email.",
      phone: (v) =>
        !v.trim() || /^[+\d\s()-]{7,}$/.test(v.trim())
          ? ""
          : "Please enter a valid phone number.",
      message: (v) =>
        v.trim().length >= 10 ? "" : "Message must be at least 10 characters.",
    };
    for (const k in rules) {
      const m = rules[k](d[k] || "");
      $("#e-" + k).textContent = m;
      if (m) ok = false;
    }
    if (!ok) return say("Please fix the highlighted fields.", true);
    if (d.website) return; // honeypot
    const ep = C.contact.formEndpoint;
    if (!ep) {
      const mail = `mailto:${C.contact.email}?subject=${encodeURIComponent("Portfolio Contact from " + d.name.trim())}&body=${encodeURIComponent(d.message + "\n\n— " + d.name + " (" + d.email + (d.phone ? ", " + d.phone : "") + ")")}`;
      return say(
        `The form isn't connected to a sending service yet, so nothing was sent. <a href="${esc(mail)}">Send via your email app instead</a>.`,
        true,
      );
    }
    const payload = {
      name: (d.name || "").trim(),
      email: (d.email || "").trim(),
      phone: (d.phone || "").trim(),
      message: (d.message || "").trim(),
    };
    const btn = form.querySelector('button[type="submit"]');
    const btnLabel = btn ? btn.textContent : "";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Spinning the web…";
    }
    try {
      const isAppsScript = ep.includes("script.google.com");
      if (isAppsScript) {
        // Plain form POST (no preflight); Apps Script replies with readable JSON.
        const r = await fetch(ep, {
          method: "POST",
          body: new URLSearchParams(payload),
        });
        const j = await r.json();
        if (!j.success)
          throw new Error(j.message || "Script reported an error");
      } else {
        const r = await fetch(ep, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            timestamp: new Date().toISOString(),
            ...payload,
          }),
        });
        if (!r.ok) throw new Error(r.status);
      }
      form.reset();
      say(
        "Thwip! Your message has been sent. My spidey-sense is already tingling.",
      );
    } catch (err) {
      console.error("Contact form error:", err);
      say(
        "Looks like a villain cut the web line—your message didn't go through. Please email me directly so we can still connect.",
        true,
      );
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = btnLabel;
      }
    }
  });
}

/* ========== 3D scene ========== */
const scroll = { p: 0 };
function webglOK() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl") || c.getContext("experimental-webgl"));
  } catch {
    return false;
  }
}

function buildSamurai() {
  const g = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({
    color: 0x1a1010,
    roughness: 0.6,
    metalness: 0.3,
  });
  const red = new THREE.MeshStandardMaterial({
    color: 0x790b13,
    roughness: 0.5,
    metalness: 0.2,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xc49a59,
    roughness: 0.3,
    metalness: 0.9,
  });
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  g.userData.body = add(
    new THREE.CylinderGeometry(0.42, 0.75, 1.8, 8),
    red,
    0,
    0,
    0,
  );
  add(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 12), gold, 0, -0.15, 0); // obi
  add(new THREE.CylinderGeometry(0.75, 0.95, 0.5, 8), dark, 0, -1.05, 0); // hakama
  add(new THREE.BoxGeometry(1.4, 0.22, 0.6), dark, 0, 0.75, 0); // shoulders
  add(
    new THREE.SphereGeometry(0.28, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xe5d2b8, roughness: 0.8 }),
    0,
    1.25,
    0,
  );
  add(new THREE.ConeGeometry(0.85, 0.38, 24), dark, 0, 1.55, 0); // kasa hat
  const sword = add(
    new THREE.BoxGeometry(0.05, 2.4, 0.08),
    gold,
    0.62,
    -0.1,
    0.25,
  );
  sword.rotation.z = -0.5;
  add(
    new THREE.BoxGeometry(0.07, 0.5, 0.12),
    dark,
    0.98,
    -1.2,
    0.25,
  ).rotation.z = -0.5;
  return g;
}

function initializeThreeScene() {
  const canvas = $("#scene");
  if (!window.THREE || !webglOK()) {
    document.body.classList.add("no-webgl");
    return;
  }
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.25 : 2));
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x100b0b, 0.055);
  const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  cam.position.set(0, 0.4, 7);

  scene.add(new THREE.AmbientLight(0xfff0dc, 0.25));
  const rim = new THREE.PointLight(0xc03040, 14, 20);
  rim.position.set(-3, 2, 3);
  scene.add(rim);
  const key = new THREE.DirectionalLight(0xfff0dc, 0.8);
  key.position.set(4, 3, 4);
  scene.add(key);

  // red moon + torii + mountains
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(2.2, 48),
    new THREE.MeshBasicMaterial({ color: 0x790b13, fog: false }),
  );
  moon.position.set(2.8, 1.6, -9);
  scene.add(moon);
  const toriiMat = new THREE.MeshBasicMaterial({ color: 0x2a060a });
  const torii = new THREE.Group();
  [
    [-1.3, 0],
    [1.3, 0],
  ].forEach(([x]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.2, 0.28), toriiMat);
    m.position.set(x, 0, 0);
    torii.add(m);
  });
  [
    [0, 1.6, 3.6],
    [0, 1.0, 2.8],
  ].forEach(([x, y, w]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.26, 0.3), toriiMat);
    m.position.set(x, y, 0);
    torii.add(m);
  });
  torii.position.set(-6.5, -1.6, -11);
  scene.add(torii);
  const mtn = new THREE.Shape();
  mtn.moveTo(-14, 0);
  [
    [-9, 2.5],
    [-6, 1.2],
    [-2, 3.6],
    [3, 1.4],
    [8, 3],
    [14, 0],
  ].forEach((p) => mtn.lineTo(...p));
  const mountains = new THREE.Mesh(
    new THREE.ShapeGeometry(mtn),
    new THREE.MeshBasicMaterial({ color: 0x1b0a0c }),
  );
  mountains.position.set(0, -3.6, -12);
  scene.add(mountains);

  // samurai: procedural by default, GLB if configured
  const samurai = new THREE.Group();
  samurai.position.set(isMobile ? 0 : 2.4, -0.3, 0);
  const proc = buildSamurai();
  samurai.add(proc);
  scene.add(samurai);
  let mixer;
  const mclock = new THREE.Clock();
  if (C.hero.model && THREE.GLTFLoader) {
    new THREE.GLTFLoader().load(
      C.hero.model,
      (gltf) => {
        samurai.remove(proc);
        const m = gltf.scene,
          h = C.hero.modelHeight || 3.6;
        let box = new THREE.Box3().setFromObject(m),
          size = box.getSize(new THREE.Vector3());
        m.scale.setScalar(h / Math.max(size.y, 0.001));
        box.setFromObject(m);
        const c = box.getCenter(new THREE.Vector3());
        m.position.set(-c.x, -1.8 - box.min.y, -c.z);
        m.rotation.y = THREE.MathUtils.degToRad(C.hero.modelRotationY || 0);
        samurai.add(m);
        if (gltf.animations && gltf.animations.length && !reduced) {
          mixer = new THREE.AnimationMixer(m);
          const clip = [...gltf.animations].sort(
            (x, y) => y.duration - x.duration,
          )[0];
          mixer.clipAction(clip).play();
        }
      },
      undefined,
      () =>
        console.warn("Samurai model failed to load; using built-in figure."),
    );
  }

  // petals + embers
  const mk = (n, color, size, spread) => {
    const pos = new Float32Array(n * 3),
      seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos.set(
        [
          (Math.random() - 0.5) * spread,
          Math.random() * 12 - 6,
          Math.random() * 12 - 8,
        ],
        i * 3,
      );
      seed[i] = Math.random() * 6.28;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color,
        size,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    pts.userData = { seed, n };
    scene.add(pts);
    return pts;
  };
  const petals = mk(isMobile ? 40 : 110, 0xf2b8c0, 0.09, 16),
    embers = mk(isMobile ? 30 : 80, 0xc49a59, 0.04, 14);

  const mouse = { x: 0, y: 0 };
  addEventListener(
    "pointermove",
    (e) => {
      mouse.x = e.clientX / innerWidth - 0.5;
      mouse.y = e.clientY / innerHeight - 0.5;
    },
    { passive: true },
  );
  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
  };
  resize();
  addEventListener("resize", () => {
    resize();
    stops = [];
  });

  const clock = new THREE.Clock();
  let running = true,
    raf;
  const drift = (pts, t, fall, sway) => {
    const a = pts.geometry.attributes.position,
      { seed, n } = pts.userData;
    for (let i = 0; i < n; i++) {
      let y = a.getY(i) - fall;
      if (y < -6) y = 6;
      a.setY(i, y);
      a.setX(i, a.getX(i) + Math.sin(t + seed[i]) * sway);
    }
    a.needsUpdate = true;
  };

  // roaming path: the figure peeks in from alternating edges and leaps across between sections
  const roam = !isMobile && !reduced;
  const halfW = () =>
    Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) *
    cam.position.z *
    cam.aspect;
  let stops = [],
    bounds = [],
    lastH = 0,
    prevY = scrollY,
    prevT = 0,
    vel = 0;
  const measure = () => {
    const sel = [
      "#home",
      "#about",
      "#arsenal",
      ...document.querySelectorAll(".project"),
      "#journal",
      "#certifications",
      "#contact",
    ];
    stops = sel
      .map((x) => (typeof x === "string" ? $(x) : x))
      .filter(Boolean)
      .map((n, i) => {
        const r = n.getBoundingClientRect();
        return {
          top: r.top + scrollY,
          bottom: r.bottom + scrollY,
          side: i === 0 ? "hero" : i % 2 ? "r" : "l",
        };
      });
    bounds = stops.map((st, n) =>
      n < stops.length - 1 ? (st.bottom + stops[n + 1].top) / 2 : Infinity,
    );
    lastH = document.documentElement.scrollHeight;
  };
  const spot = (st) => {
    if (st.side === "hero")
      return {
        x: isMobile ? 0 : halfW() * 0.47,
        y: -0.3,
        s: 1,
        ry: -0.35,
        rz: 0,
      };
    const sx = st.side === "r" ? 1 : -1;
    return {
      x: sx * (halfW() + 0.2),
      y: -0.5,
      s: 0.8,
      ry: -sx * 0.8,
      rz: sx * 0.12,
    };
  };
  const place = (t, breathe) => {
    const dt = Math.max(t - prevT, 0.001);
    prevT = t;
    const bob = reduced ? 0 : Math.sin(t * 0.8) * 0.05;
    if (!roam) {
      const vis = THREE.MathUtils.clamp(
          1 - (scrollY - innerHeight * 0.25) / (innerHeight * 0.55),
          0,
          1,
        ),
        H = spot({ side: "hero" });
      samurai.visible = vis > 0.01;
      samurai.scale.set(vis, (1 + breathe) * vis, vis);
      samurai.position.set(H.x, H.y + bob, 0);
      samurai.rotation.set(0, H.ry + mouse.x * 0.5, 0);
      return;
    }
    if (
      !stops.length ||
      Math.abs(document.documentElement.scrollHeight - lastH) > 4
    )
      measure();
    vel += ((scrollY - prevY) / dt - vel) * 0.1;
    prevY = scrollY;
    const probe = scrollY + innerHeight * 0.5,
      W = innerHeight * 0.45;
    const i = Math.max(
        0,
        bounds.findIndex((b) => probe < b + W),
      ),
      a = stops[i],
      b = stops[Math.min(i + 1, stops.length - 1)];
    const k =
      bounds[i] === Infinity
        ? 0
        : THREE.MathUtils.clamp((probe - (bounds[i] - W)) / (2 * W), 0, 1);
    const e = k * k * (3 - 2 * k),
      arc = Math.sin(Math.PI * e),
      A = spot(a),
      B = spot(b),
      L = (u, v) => u + (v - u) * e;
    const sc = L(A.s, B.s) * (1 - arc * 0.12);
    samurai.visible = true;
    samurai.scale.set(sc, sc * (1 + breathe), sc);
    samurai.position.set(L(A.x, B.x), L(A.y, B.y) + arc * 1.1 + bob, 0);
    samurai.rotation.set(
      THREE.MathUtils.clamp(vel * 0.00006, -0.18, 0.18),
      L(A.ry, B.ry) + mouse.x * 0.3,
      L(A.rz, B.rz),
    );
    if (mixer) mixer.timeScale = 1 + Math.min(Math.abs(vel) / 1500, 1.5);
  };

  const frame = () => {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const t = clock.getElapsedTime(),
      p = scroll.p;
    if (mixer) mixer.update(mclock.getDelta());
    if (!reduced) {
      drift(petals, t, 0.012, 0.004);
      drift(embers, t * 0.7, -0.004 * -1, 0.002);
    }
    const breathe = reduced ? 0 : Math.sin(t * 1.6) * 0.03;
    place(t, breathe);
    moon.position.y = 1.6 - p * 3;
    moon.material.color.setHSL(0, 0.8, 0.2 + 0.12 * Math.sin(p * 6));
    rim.intensity = 12 + Math.sin(t * 2) * 2;
    cam.position.x += (mouse.x * 1.2 - cam.position.x) * 0.04;
    cam.position.y += (0.4 - mouse.y * 0.8 - cam.position.y) * 0.04;
    cam.lookAt(0, 0, 0);
    renderer.render(scene, cam);
  };
  frame();
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) {
      clock.getDelta();
      frame();
    } else cancelAnimationFrame(raf);
  });
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    document.body.classList.add("no-webgl");
  });
}

function initializePortrait3D() {
  const box = $("#portrait"),
    url = C.about.model || C.hero.model;
  if (!box || !url || !window.THREE || !THREE.GLTFLoader || !webglOK()) return;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  box.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  const fy = C.about.modelFocusY ?? 0.95,
    dist = C.about.modelDistance ?? 3.2;
  cam.position.set(0, fy, dist);
  cam.lookAt(0, fy, 0);
  scene.add(new THREE.AmbientLight(0xfff0dc, 0.6));
  const key = new THREE.DirectionalLight(0xfff0dc, 1.1);
  key.position.set(2, 3, 4);
  scene.add(key);
  const rim = new THREE.PointLight(0xd02030, 10, 12);
  rim.position.set(-2, 1.5, 1.5);
  scene.add(rim);
  const render = () => renderer.render(scene, cam);
  const resize = () => {
    const w = box.clientWidth,
      h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    render();
  };
  new ResizeObserver(resize).observe(box);
  resize();
  let model,
    mixer,
    inView = false,
    tx = 0;
  const clock = new THREE.Clock();
  box.addEventListener("pointermove", (e) => {
    const r = box.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 0.8;
  });
  box.addEventListener("pointerleave", () => {
    tx = 0;
  });
  const loop = () => {
    if (!inView) return;
    requestAnimationFrame(loop);
    if (mixer) mixer.update(clock.getDelta());
    if (model) model.rotation.y += (tx - model.rotation.y) * 0.06;
    render();
  };
  new IntersectionObserver((es) => {
    const v = es[0].isIntersecting;
    if (v && !inView) {
      inView = true;
      clock.getDelta();
      loop();
    } else inView = v;
  }).observe(box);
  new THREE.GLTFLoader().load(
    url,
    (gltf) => {
      model = gltf.scene;
      const h = C.hero.modelHeight || 3.6;
      let b = new THREE.Box3().setFromObject(model);
      model.scale.setScalar(
        h / Math.max(b.getSize(new THREE.Vector3()).y, 0.001),
      );
      b.setFromObject(model);
      const c = b.getCenter(new THREE.Vector3());
      model.position.set(-c.x, -1.8 - b.min.y, -c.z);
      scene.add(model);
      box.classList.add("has-3d");
      if (gltf.animations.length && !reduced) {
        mixer = new THREE.AnimationMixer(model);
        mixer
          .clipAction(
            [...gltf.animations].sort((x, y) => y.duration - x.duration)[0],
          )
          .play();
      }
      render();
    },
    undefined,
    () => {
      canvas.remove();
      console.warn("Portrait model failed to load; showing image instead.");
    },
  );
}

/* ========== animation ========== */
function initializeAnimations() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({
    trigger: document.body,
    start: "top top",
    end: "bottom bottom",
    onUpdate: (s) => {
      scroll.p = s.progress;
    },
  });
  if (reduced) return;
  gsap.from(".hero-text > *", {
    y: 50,
    opacity: 0,
    duration: 1.2,
    stagger: 0.18,
    ease: "power3.out",
    delay: 0.3,
  });
  gsap.from(".nav", { y: -40, opacity: 0, duration: 1, delay: 0.6 });
  gsap.utils.toArray("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 60,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });
  if (!isMobile)
    gsap.utils.toArray(".shot img").forEach((im) =>
      gsap.fromTo(
        im,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: im.parentElement, scrub: true },
        },
      ),
    );
  gsap.utils.toArray(".sec").forEach((s) =>
    gsap.from(s, {
      "--k": 0,
      scrollTrigger: {
        trigger: s,
        start: "top bottom",
        end: "top 40%",
        scrub: true,
      },
    }),
  );
}

/* ========== boot ========== */
async function init() {
  try {
    C = await loadPortfolioContent();
  } catch (err) {
    const f = $("#fallback");
    f.hidden = false;
    f.innerHTML = `<strong>Couldn't load content.json.</strong><br>Serve this folder with a local server (e.g. <code>python3 -m http.server</code>) and check the JSON is valid.<br><small>${esc(err.message)}</small>`;
    return;
  }
  [
    renderNav,
    renderHero,
    renderAbout,
    renderTools,
    renderProjects,
    renderBlogs,
    renderCertifications,
    renderContact,
    renderFooter,
  ].forEach((fn) => {
    try {
      fn();
    } catch (e) {
      console.error(fn.name, e);
    }
  });
  initializeNavigation();
  initializeContactForm();
  initializeAnimations();
  initializeThreeScene();
  initializePortrait3D();
}
document.addEventListener("DOMContentLoaded", init);
