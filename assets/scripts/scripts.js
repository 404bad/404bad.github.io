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
const mqMobile = matchMedia("(max-width: 900px)");
const isMobile = mqMobile.matches;
// The 3D layout is chosen once at load, so rebuild when the window crosses the phone/desktop breakpoint (e.g. rotating a phone or toggling device mode).
mqMobile.addEventListener && mqMobile.addEventListener("change", () => location.reload());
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
  $("#about").dataset.kanji = "ORIGIN";
  $("#about").innerHTML = `
  <div class="about-grid">
    <div data-reveal class="portrait show-img" id="portrait">${img(a.image, a.imageAlt || a.name)}<button type="button" class="portrait-toggle" id="portraitToggle" aria-pressed="false">View 3D</button></div>
    <div>
      <p class="label" data-reveal>${esc(a.role)}</p>
      <h2 id="aboutTitle" data-reveal>${esc(a.heading)}</h2>
      <p data-reveal><strong>${esc(a.name)}</strong> — ${esc(a.intro)}</p>
      <p data-reveal>${esc(a.description)}</p>
      <div class="meta" data-reveal><span class="meta-loc"><svg class="loc-ico" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>${esc(a.location)}</span><span>Focus: ${esc(a.currentFocus)}</span></div>
      <blockquote data-reveal>${esc(a.philosophy)}</blockquote>
    </div>
  </div>
  <div class="about-extra">
    <div class="about-highlights">
      <div class="stats" data-reveal>${(a.statistics || []).map((s) => `<div><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join("")}</div>
      <ul class="tags" data-reveal>${(a.interests || []).map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
    </div>
    <ol class="timeline">${(a.timeline || []).map((t) => `<li data-reveal><time>${esc(t.year)}</time><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`).join("")}</ol>
  </div>`;
}

function renderTools() {
  const t = C.tools,
    groups = {};
  (t.items || []).forEach((i) =>
    (groups[i.category || "Other Technologies"] ||= []).push(i),
  );
  $("#arsenal").dataset.kanji = "GEAR";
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
  $("#projects").dataset.kanji = "BUILDS";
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
  $("#journal").dataset.kanji = "NOTES";
  $("#journal").innerHTML =
    `<p class="label" data-reveal>Thoughts from the Journey</p><h2 id="blogTitle" data-reveal>${esc(b.heading)}</h2>
  <div class="posts">${(b.items || []).map(post).join("")}</div>${link(b.viewAllUrl, b.viewAllLabel || "View All Articles", "btn view-all")}`;
}

function renderCertifications() {
  const c = C.certifications;
  $("#certifications").dataset.kanji = "PROOF";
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
  $("#contact").dataset.kanji = "SWING BY";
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
  <svg class="torii" width="72" height="72" viewBox="0 0 100 100" fill="#c49a59" aria-hidden="true"><ellipse cx="50" cy="62" rx="10" ry="16"/><circle cx="50" cy="38" r="7"/><g fill="none" stroke="#c49a59" stroke-width="3.2" stroke-linecap="round"><path d="M44 36C30 24 20 22 10 14M44 42C28 40 16 44 6 40M44 52C28 58 18 68 10 86M45 60C36 72 32 82 28 96"/><path d="M56 36C70 24 80 22 90 14M56 42C72 40 84 44 94 40M56 52C72 58 82 68 90 86M55 60C64 72 68 82 72 96"/></g></svg>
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

function makeSkyline(color, z, y, seed) {
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const shape = new THREE.Shape(), wins = [];
  let x = -18; shape.moveTo(x, 0);
  while (x < 18) {
    const w = 0.7 + rnd() * 1.4, h = 3 + rnd() * 4.5;
    shape.lineTo(x, h); shape.lineTo(x + w, h);
    if (rnd() > 0.7) { shape.lineTo(x + w / 2 - 0.05, h); shape.lineTo(x + w / 2 - 0.05, h + 0.8); shape.lineTo(x + w / 2 + 0.05, h + 0.8); shape.lineTo(x + w / 2 + 0.05, h); } // antenna
    for (let n = 0; n < 5; n++) if (rnd() > 0.45) wins.push(x + 0.12 + rnd() * (w - 0.24), 0.4 + rnd() * (h - 0.8), 0.02);
    x += w;
  }
  shape.lineTo(18, 0); shape.lineTo(18, -4); shape.lineTo(-18, -4);
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color }));
  mesh.position.set(0, y, z);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(wins, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffd27a, size: 0.07, transparent: true, opacity: 0.45, depthWrite: false, fog: false }));
  mesh.add(pts);
  return mesh;
}

function initializeThreeScene(onHeroReady) {
  const canvas = $("#scene");
  if (!window.THREE || !webglOK()) {
    document.body.classList.add("no-webgl");
    onHeroReady && onHeroReady();
    return;
  }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.25 : 2));
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x100b0b, 0.05);
  const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  cam.position.set(0, 0.4, 7);

  scene.add(new THREE.AmbientLight(0xfff0dc, 0.3));
  const rim = new THREE.PointLight(0xd0162a, 14, 20); rim.position.set(-3, 2, 3); scene.add(rim);
  const cyanRim = new THREE.PointLight(0x00b8d4, 6, 18); cyanRim.position.set(4, 0, 3); scene.add(cyanRim);
  const key = new THREE.DirectionalLight(0xfff0dc, 0.8); key.position.set(4, 3, 4); scene.add(key);

  const skylines = [makeSkyline(0x1d0b10, -14, -8.4, 7), makeSkyline(0x120709, -11, -9.2, 31)];
  scene.add(...skylines);

  // samurai group is now the hero figure: procedural by default, GLB if configured
  const samurai = new THREE.Group();
  const proc = buildSamurai(); samurai.add(proc); scene.add(samurai);
  const handL = new THREE.Object3D(), handR = new THREE.Object3D(), handPos = new THREE.Vector3();
  handL.position.set(-1.65, 1.5, 0.25); handR.position.set(1.65, 1.5, 0.05);
  samurai.add(handL, handR);
  const webPts = new Float32Array(6), webGeo = new THREE.BufferGeometry();
  webGeo.setAttribute("position", new THREE.BufferAttribute(webPts, 3));
  const webLineMat = new THREE.LineBasicMaterial({ color: 0xfff0dc, transparent: true, opacity: 0.75, depthWrite: false });
  const webLine = new THREE.Line(webGeo, webLineMat);
  webLine.frustumCulled = false; webLine.visible = false; scene.add(webLine);
  let mixer; const mclock = new THREE.Clock();
  if (C.hero.model && THREE.GLTFLoader) {
    new THREE.GLTFLoader().load(C.hero.model, (gltf) => {
      samurai.remove(proc);
      const m = gltf.scene, h = C.hero.modelHeight || 3.6;
      let box = new THREE.Box3().setFromObject(m);
      m.scale.setScalar(h / Math.max(box.getSize(new THREE.Vector3()).y, 0.001));
      box.setFromObject(m); const c = box.getCenter(new THREE.Vector3());
      m.position.set(-c.x, -1.8 - box.min.y, -c.z);
      m.rotation.y = THREE.MathUtils.degToRad(C.hero.modelRotationY || 0);
      // Locate the left/right hand tips in samurai-local space before attaching to samurai
      m.updateMatrixWorld(true);
      const minPt = new THREE.Vector3(Infinity, 0, 0), maxPt = new THREE.Vector3(-Infinity, 0, 0), v = new THREE.Vector3();
      m.traverse((obj) => {
        if (!obj.isMesh || !obj.geometry || !obj.geometry.attributes.position) return;
        const pos = obj.geometry.attributes.position;
        for (let idx = 0; idx < pos.count; idx++) {
          v.fromBufferAttribute(pos, idx).applyMatrix4(obj.matrixWorld);
          if (v.x < minPt.x) minPt.copy(v);
          if (v.x > maxPt.x) maxPt.copy(v);
        }
      });
      if (isFinite(minPt.x)) handL.position.set(minPt.x * 0.9, minPt.y, minPt.z);
      if (isFinite(maxPt.x)) handR.position.set(maxPt.x * 0.9, maxPt.y, maxPt.z);
      samurai.add(m);
      if (gltf.animations && gltf.animations.length && !reduced) {
        mixer = new THREE.AnimationMixer(m);
        mixer.clipAction([...gltf.animations].sort((a, b) => b.duration - a.duration)[0]).play();
      }
      onHeroReady && onHeroReady();
    }, undefined, () => {
      console.warn("Hero model failed to load; using built-in figure.");
      onHeroReady && onHeroReady();
    });
  } else {
    onHeroReady && onHeroReady();
  }

  // Floating 3D starfield & constellation bokeh (replaces falling rain particles)
  const glowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.35, "rgba(255,255,255,0.45)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const mkLayer = (n, color, size, op, spreadX, spreadY, zMin, zMax) => {
    const pos = new Float32Array(n * 3), base = new Float32Array(n * 3), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (Math.random() - 0.5) * spreadX, y = (Math.random() - 0.5) * spreadY, z = zMin + Math.random() * (zMax - zMin);
      pos.set([x, y, z], i * 3); base.set([x, y, z], i * 3); seed[i] = Math.random() * 6.28;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      color, size, map: glowTex, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    pts.userData = { base, seed, n }; scene.add(pts); return pts;
  };
  const stars = mkLayer(isMobile ? 28 : 75, 0xfff0dc, 0.14, 0.55, 18, 11, -10, -2);
  const bokeh = mkLayer(isMobile ? 12 : 28, 0xe4182d, 0.36, 0.28, 16, 10, -9, -3);
  const netMax = isMobile ? 0 : 120;
  const netPos = new Float32Array(netMax * 6), netGeo = new THREE.BufferGeometry();
  netGeo.setAttribute("position", new THREE.BufferAttribute(netPos, 3));
  const netLines = new THREE.LineSegments(netGeo, new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.12, depthWrite: false }));
  netLines.frustumCulled = false; if (netMax) scene.add(netLines);

  const floatLayer = (pts, t, ampX, ampY, speed) => {
    const a = pts.geometry.attributes.position, { base, seed, n } = pts.userData;
    for (let i = 0; i < n; i++) {
      const s = seed[i], bx = base[i * 3], by = base[i * 3 + 1];
      a.setX(i, bx + Math.sin(t * speed + s) * ampX);
      a.setY(i, by + Math.cos(t * speed * 0.8 + s * 1.3) * ampY);
    }
    a.needsUpdate = true;
    if (pts === stars && netMax) {
      let seg = 0;
      for (let i = 0; i < n && seg < netMax; i++) {
        const ax = a.getX(i), ay = a.getY(i), az = a.getZ(i);
        for (let j = i + 1; j < n && seg < netMax; j++) {
          const dx = ax - a.getX(j), dy = ay - a.getY(j), dz = az - a.getZ(j);
          if (dx * dx + dy * dy + dz * dz < 4.8) {
            const k = seg * 6;
            netPos[k] = ax; netPos[k + 1] = ay; netPos[k + 2] = az;
            netPos[k + 3] = a.getX(j); netPos[k + 4] = a.getY(j); netPos[k + 5] = a.getZ(j);
            seg++;
          }
        }
      }
      netGeo.setDrawRange(0, seg * 2);
      netGeo.attributes.position.needsUpdate = true;
    }
  };

  if (isMobile) {
    skylines.forEach((m) => (m.visible = false));
    stars.visible = bokeh.visible = false;
  }
  const mouse = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  const halfW = () => Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z * cam.aspect;
  let stops = [], bounds = [], lastH = 0, prevY = scrollY, prevT = 0, vel = 0;
  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    stops = [];
  };
  resize(); addEventListener("resize", resize);

  /* ---------- the hero figure's path through the page ---------- */
  const roam = !reduced;
  const KEYS = [["#home", "home"], ["#about", "about"], ["#arsenal", "arsenal"], [".project", "projects"], ["#journal", "journal"], ["#certifications", "certifications"], ["#contact", "contact"]];
  const measure = () => {
    stops = [];
    KEYS.forEach(([sel, key]) => document.querySelectorAll(sel).forEach((n, idx) => stops.push({ n, key, idx })));
    stops.forEach((st, i) => {
      const r = st.n.getBoundingClientRect();
      st.top = r.top + scrollY; st.bottom = r.bottom + scrollY; st.side = i === 0 ? "hero" : i % 2 ? "r" : "l";
    });
    bounds = stops.map((st, n) => (n < stops.length - 1 ? (st.bottom + stops[n + 1].top) / 2 : Infinity));
    lastH = document.documentElement.scrollHeight;
  };
  const spot = (st) => {
    const hw = halfW();
    if (st.side === "hero") return isMobile ? { x: hw * 0.25, y: -1.95, s: 0.34, ry: -0.35, rz: 0 } : { x: hw * 0.42, y: -0.3, s: 1, ry: -0.35, rz: 0 };
    const sx = st.side === "r" ? 1 : -1;
    return isMobile ? { x: sx * (hw * 0.88), y: -1.85, s: 0.27, ry: -sx * 0.8, rz: sx * 0.12 } : { x: sx * (hw + 0.2), y: -0.5, s: 0.8, ry: -sx * 0.8, rz: sx * 0.12 };
  };

  /* ---------- comic speech + sound effects ---------- */
  const speechEl = $("#speech"), sfxEl = $("#sfx");
  let speakTimer, sfxTimer, shown = -1, flying = false, lastSpeak = 0;
  const speak = (text) => {
    if (!text || !speechEl) return;
    clearTimeout(speakTimer);
    speechEl.innerHTML = `<div class="bubble">${esc(text)}</div>`;
    speechEl.classList.add("show");
    speakTimer = setTimeout(() => speechEl.classList.remove("show"), Math.min(6500, 2400 + text.length * 55));
  };
  const burst = () => {
    if (!sfxEl) return;
    const words = C.sfx && C.sfx.length ? C.sfx : ["THWIP!"], w = words[Math.floor(Math.random() * words.length)];
    sfxEl.innerHTML = `<span class="burst" style="--r:${Math.floor(Math.random() * 28 - 14)}deg"><b>${esc(w)}</b></span>`;
    sfxEl.classList.add("show"); clearTimeout(sfxTimer);
    sfxTimer = setTimeout(() => sfxEl.classList.remove("show"), 850);
  };
  const lineFor = (st) => {
    const arr = (C.speech || {})[st.key];
    if (!arr || !arr.length) return "";
    return Array.isArray(arr) ? (st.key === "projects" ? arr[st.idx % arr.length] : arr[Math.floor(Math.random() * arr.length)]) : arr;
  };
  const hv = new THREE.Vector3();
  const trackSpeech = () => {
    const talking = speechEl && speechEl.classList.contains("show"), popping = sfxEl && sfxEl.classList.contains("show");
    if (!talking && !popping) return;
    hv.set(0, 1.1 * samurai.scale.x, 0).add(samurai.position).project(cam);
    const px = (hv.x * 0.5 + 0.5) * innerWidth, py = (-hv.y * 0.5 + 0.5) * innerHeight;
    if (talking) {
      const b = speechEl.firstElementChild; if (!b) return;
      const w = b.offsetWidth, h = b.offsetHeight, m = 10;
      const side = isMobile ? "u" : px > innerWidth * 0.55 ? "l" : "r";
      let x = side === "l" ? px - w - 28 : side === "r" ? px + 28 : px - w / 2;
      let y = py - h - (isMobile ? 40 : 14);
      x = clamp(x, m, innerWidth - w - m); y = clamp(y, 70, innerHeight - h - 24);
      b.style.setProperty("--tx", clamp(px - x, 26, w - 26) + "px");
      speechEl.style.transform = `translate(${x}px,${y}px)`;
    }
    if (popping) sfxEl.style.transform = `translate(${clamp(px - 70, 4, innerWidth - 150)}px,${clamp(py - 20, 70, innerHeight - 110)}px)`;
  };

  const place = (t, breathe) => {
    const dt = Math.max(t - prevT, 0.001); prevT = t;
    const bob = reduced ? 0 : Math.sin(t * 0.8) * 0.05;
    if (!roam) {
      const H = spot({ side: "hero" }), vis = clamp(1 - (scrollY - innerHeight * 0.25) / (innerHeight * 0.55), 0, 1);
      samurai.visible = vis > 0.01; samurai.scale.set(vis, (1 + breathe) * vis, vis);
      samurai.position.set(H.x, H.y + bob, 0); samurai.rotation.set(0, H.ry + mouse.x * 0.5, 0);
      webLine.visible = false; canvas.style.zIndex = "";
      if (shown < 0 && t > 2.4) { shown = 0; speak(lineFor({ key: "home" })); }
      return;
    }
    if (!stops.length || Math.abs(document.documentElement.scrollHeight - lastH) > 4) measure();
    vel += ((scrollY - prevY) / dt - vel) * 0.1; prevY = scrollY;
    const probe = scrollY + innerHeight * 0.5, W = innerHeight * 0.45;
    const i = Math.max(0, bounds.findIndex((b) => probe < b + W)), a = stops[i], b = stops[Math.min(i + 1, stops.length - 1)];
    const k = bounds[i] === Infinity ? 0 : clamp((probe - (bounds[i] - W)) / (2 * W), 0, 1);
    const e = k * k * (3 - 2 * k), arc = Math.sin(Math.PI * e), A = spot(a), B = spot(b), L = (u, v) => u + (v - u) * e;
    const horiz = clamp(Math.abs(B.x - A.x) / Math.max(halfW() * 2, 1), 0, 1), midArc = arc * horiz, dir = Math.sign(B.x - A.x);
    const sc = L(A.s, B.s) * (1 - midArc * 0.08);
    samurai.visible = true; samurai.scale.set(sc, sc * (1 + breathe), sc);
    // Swing along a pendulum arc on a web and recede into the background in the middle of the horizontal crossing
    samurai.position.set(L(A.x, B.x), L(A.y, B.y) - midArc * (isMobile ? 0.45 : 0.85) + bob, -midArc * (isMobile ? 2.6 : 5.0));
    samurai.rotation.set(
      clamp(vel * 0.00006, -0.18, 0.18) + midArc * 0.22,
      L(A.ry, B.ry) + mouse.x * 0.3,
      L(A.rz, B.rz) - dir * Math.sin(Math.PI * 2 * e) * 0.32 * horiz
    );
    canvas.style.zIndex = midArc > 0.15 ? "1" : "";
    if (midArc > 0.03) {
      samurai.updateMatrixWorld(true);
      (dir >= 0 ? handL : handR).getWorldPosition(handPos);
      webLine.visible = true;
      webLineMat.opacity = 0.75 * Math.min(1, midArc * 1.4);
      webPts[0] = handPos.x; webPts[1] = handPos.y; webPts[2] = handPos.z;
      webPts[3] = (A.x + B.x) * 0.5; webPts[4] = 5.5; webPts[5] = samurai.position.z - 0.5;
      webGeo.attributes.position.needsUpdate = true;
    } else {
      webLine.visible = false;
    }
    if (mixer) mixer.timeScale = 1 + Math.min(Math.abs(vel) / 1500, 1.5);
    // sound effect while leaping, speech bubble when landed
    if (k > 0.12 && k < 0.88) { if (!flying) { flying = true; if (t > 2.4) burst(); } } else flying = false;
    const target = k > 0.5 ? i + 1 : i, now = performance.now();
    if ((k <= 0.1 || k >= 0.9) && target !== shown && t > 2.4 && now - lastSpeak > 1400) {
      shown = target; lastSpeak = now; speak(lineFor(stops[target]));
    }
  };

  const clamp = THREE.MathUtils.clamp;
  const clock = new THREE.Clock(); let running = true, raf;
  const frame = () => {
    if (!running) return; raf = requestAnimationFrame(frame);
    const t = clock.getElapsedTime();
    if (mixer) mixer.update(mclock.getDelta());
    if (!reduced) {
      floatLayer(stars, t, 0.25, 0.22, 0.35); floatLayer(bokeh, t, 0.4, 0.3, 0.22);
    }
    place(t, reduced ? 0 : Math.sin(t * 1.6) * 0.03);
    rim.intensity = 12 + Math.sin(t * 2) * 2;
    cam.position.x += (mouse.x * 1.2 - cam.position.x) * 0.04;
    cam.position.y += (0.4 - mouse.y * 0.8 - cam.position.y) * 0.04;
    cam.lookAt(0, 0, 0);
    trackSpeech();
    renderer.render(scene, cam);
  };
  frame();
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) { clock.getDelta(); mclock.getDelta(); frame(); } else cancelAnimationFrame(raf);
  });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); document.body.classList.add("no-webgl"); });
}

/* ========== graffiti ========== */
function webSvg() {
  const N = 8, R = 48, sp = [], rings = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; sp.push(`M50 50L${(50 + Math.cos(a) * R).toFixed(1)} ${(50 + Math.sin(a) * R).toFixed(1)}`); }
  [14, 26, 38, 48].forEach((r) => {
    let d = "";
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2, m = (a + b) / 2;
      if (!i) d += `M${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`;
      d += `Q${(50 + Math.cos(m) * r * 0.9).toFixed(1)} ${(50 + Math.sin(m) * r * 0.9).toFixed(1)} ${(50 + Math.cos(b) * r).toFixed(1)} ${(50 + Math.sin(b) * r).toFixed(1)}`;
    }
    rings.push(d);
  });
  return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="${sp.join("")}"/><path d="${rings.join("")}"/></svg>`;
}
const ICONS = {
  spider: '<svg viewBox="0 0 100 100" fill="currentColor"><ellipse cx="50" cy="62" rx="10" ry="16"/><circle cx="50" cy="38" r="7"/><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M44 36C30 24 20 22 10 14M44 42C28 40 16 44 6 40M44 52C28 58 18 68 10 86M45 60C36 72 32 82 28 96"/><path d="M56 36C70 24 80 22 90 14M56 42C72 40 84 44 94 40M56 52C72 58 82 68 90 86M55 60C64 72 68 82 72 96"/></g></svg>',
  bolt: '<svg viewBox="0 0 100 100" fill="currentColor"><path d="M58 2L18 56h26l-8 42 46-58H54z"/></svg>',
  star: '<svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 2C54 30 70 46 98 50 70 54 54 70 50 98 46 70 30 54 2 50 30 46 46 30 50 2z"/></svg>',
  crown: '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 66L8 22l28 22L60 10l24 34 28-22-4 44z"/><circle cx="8" cy="16" r="5"/><circle cx="60" cy="5" r="5"/><circle cx="112" cy="16" r="5"/><path d="M14 74h92"/></svg>',
  arrow: '<svg viewBox="0 0 160 80" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 62C40 10 90 6 148 34M148 34L118 20M148 34L128 62"/></svg>',
  splat: '<svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 8c8 0 10 12 18 14 9 2 20-6 24 4 4 9-8 15-6 24 2 9 12 14 6 22-6 8-16 0-24 4-8 4-8 18-18 18s-10-14-18-18c-8-4-18 4-24-4-6-8 4-13 6-22 2-9-10-15-6-24 4-10 15-2 24-4 8-2 10-14 18-14z"/><circle cx="12" cy="90" r="4"/><circle cx="91" cy="10" r="3"/></svg>',
};
function gfxItem(g) {
  const drips = Array.from({ length: g.drips || 0 }, (_, n) =>
    `<i class="drip" style="--dx:${(10 + (n * 78) / Math.max(g.drips, 1) + ((n * 7) % 9)).toFixed(0)}%;--dh:${22 + ((n * 17) % 34)}px;--dd:${(n * 0.35).toFixed(2)}s"></i>`).join("");
  const pos = [g.x && `left:${g.x}`, g.y && `top:${g.y}`, g.r && `right:${g.r}`, g.b && `bottom:${g.b}`].filter(Boolean).join(";");
  const style = `${pos};--rot:${g.rot || 0}deg;opacity:${g.opacity ?? 0.92}`;
  const inner = g.style === "icon" ? (g.icon === "web" ? webSvg() : ICONS[g.icon] || "") : `<span class="gt">${esc(g.text)}</span>`;
  return `<div class="g g-${g.style || "marker"} g-${g.size || "md"} c-${g.color || "red"}" style="${style}" data-speed="${g.speed || 0}">${inner}${drips}</div>`;
}
function initializeGraffiti() {
  const by = {};
  (C.graffiti || []).forEach((g) => { if (isMobile && g.mobile === false) return; (by[g.section] ||= []).push(g); });
  const layers = [];
  Object.entries(by).forEach(([id, items]) => {
    const sec = document.getElementById(id); if (!sec) return;
    const layer = document.createElement("div");
    layer.className = "gfx"; layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = items.map(gfxItem).join("");
    sec.prepend(layer); layers.push(layer);
  });
  const tags = layers.flatMap((l) => [...l.children]);
  if (reduced || !("IntersectionObserver" in window)) { tags.forEach((t) => t.classList.add("in")); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.25 });
  tags.forEach((t) => io.observe(t));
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
  const fy = C.about.modelFocusY ?? 0,
    dist = C.about.modelDistance ?? 8.6;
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
  const pivot = new THREE.Group();
  scene.add(pivot);
  let model,
    mixer,
    inView = true,
    showingImg = true,
    raf = 0,
    lastTime = performance.now();
  const toggleBtn = $("#portraitToggle");
  const startLoop = () => {
    if (raf || !inView || showingImg) return;
    lastTime = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const stopLoop = () => {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const syncToggle = () => {
    box.classList.toggle("show-img", showingImg);
    if (toggleBtn) {
      toggleBtn.textContent = showingImg ? "View 3D" : "View Photo";
      toggleBtn.setAttribute("aria-pressed", String(!showingImg));
    }
    if (showingImg) stopLoop();
    else {
      resize();
      startLoop();
    }
  };
  const togglePortrait = () => {
    if (!box.classList.contains("has-3d")) return;
    showingImg = !showingImg;
    syncToggle();
  };
  box.addEventListener("click", togglePortrait);
  const loop = (now = performance.now()) => {
    if (!inView || showingImg) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    if (mixer) mixer.update(dt);
    if (model) pivot.rotation.y = (pivot.rotation.y + dt * 0.7) % (Math.PI * 2);
    render();
  };
  new IntersectionObserver((es) => {
    inView = es[0].isIntersecting;
    if (inView) startLoop();
    else stopLoop();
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
      pivot.add(model);
      box.classList.add("has-3d");
      syncToggle();
      if (gltf.animations.length && !reduced) {
        mixer = new THREE.AnimationMixer(model);
        mixer
          .clipAction(
            [...gltf.animations].sort((x, y) => y.duration - x.duration)[0],
          )
          .play();
      }
      render();
      startLoop();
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
  if ($("#loader")) gsap.set(".hero-text > *, .nav", { opacity: 0 });
  else animateHeroEntrance();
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
    gsap.utils.toArray(".g[data-speed]").forEach((el) => {
      const sp = parseFloat(el.dataset.speed);
      if (sp) gsap.to(el, { y: sp * -140, ease: "none", scrollTrigger: { trigger: el.closest("section,footer"), start: "top bottom", end: "bottom top", scrub: true } });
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

function animateHeroEntrance() {
  if (reduced || !window.gsap) return;
  gsap.fromTo(
    ".hero-text > *",
    { y: 40, opacity: 0 },
    { y: 0, opacity: 1, duration: 1, stagger: 0.14, ease: "power3.out", clearProps: "transform,opacity" },
  );
  gsap.fromTo(
    ".nav",
    { y: -30, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.85, ease: "power3.out", delay: 0.15, clearProps: "transform,opacity" },
  );
}

/* ========== loader ========== */
function createLoaderController() {
  const el = $("#loader");
  if (!el) return { stage: () => {}, done: (cb) => cb && cb(), fail: () => {} };
  const pctEl = $("#loaderPct"),
    statusEl = $("#loaderStatus"),
    barEl = $("#loaderBar"),
    stages = [...document.querySelectorAll("#loaderStages li")];
  const STATUSES = [
    "// building...",
    "// running checks...",
    "// deploying...",
    "// live.",
  ];
  const start = performance.now();
  let finished = false;
  const setProgress = (idx, pct, text) => {
    const p = Math.max(0, Math.min(100, pct));
    if (pctEl) pctEl.textContent = String(Math.round(p)).padStart(2, "0") + "%";
    if (barEl) barEl.style.width = p + "%";
    if (statusEl) statusEl.textContent = text || STATUSES[idx] || STATUSES[0];
    stages.forEach((li, n) => {
      li.classList.toggle("is-done", n < idx || p >= 100);
      li.classList.toggle("is-active", n === idx && p < 100);
    });
  };
  const dismiss = (cb) => {
    if (finished) return;
    finished = true;
    el.classList.add("done");
    document.body.classList.remove("is-loading");
    animateHeroEntrance();
    setTimeout(() => {
      el.remove();
      cb && cb();
    }, reduced ? 80 : 560);
  };
  setProgress(0, 18);
  return {
    stage: (idx, pct, text) => !finished && setProgress(idx, pct, text),
    done: (cb) => {
      if (finished) return;
      const elapsed = performance.now() - start;
      const minShow = reduced ? 120 : 1050;
      const wait = Math.max(0, minShow - elapsed);
      setProgress(2, 82);
      setTimeout(() => {
        setProgress(3, 100);
        setTimeout(() => dismiss(cb), reduced ? 60 : 320);
      }, wait);
    },
    fail: () => dismiss(),
  };
}

/* ========== boot ========== */
async function init() {
  const loader = createLoaderController();
  const safetyTimer = setTimeout(() => loader.done(), 3500);
  try {
    C = await loadPortfolioContent();
    loader.stage(1, 48);
  } catch (err) {
    clearTimeout(safetyTimer);
    loader.fail();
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
  loader.stage(2, 72);
  initializeNavigation();
  initializeContactForm();
  initializeGraffiti();
  initializeAnimations();
  initializeThreeScene(() => {
    clearTimeout(safetyTimer);
    loader.done();
  });
  initializePortrait3D();
}
document.addEventListener("DOMContentLoaded", init);
