# The Art of Creating — Samurai Portfolio

A cinematic, content-driven portfolio built with HTML, CSS, vanilla JavaScript, Three.js and GSAP. **All content lives in `content.json`.**

## Structure
```
index.html            page shell (empty containers)
content.json          every piece of editable content
assets/css/style.css  design system and layout
assets/scripts/scripts.js  rendering, 3D scene, animation, nav, form
assets/images/        samurai/ projects/ certifications/ blog/ profile/ tools/
assets/models/samurai/  put your .glb here
```

## Run locally
`fetch()` does not work over `file://`. From this folder run one of:
```
python3 -m http.server 8000
npx serve .
```
Then open http://localhost:8000. Three.js and GSAP load from CDNs, so you need internet on first load.

## Editing content
Edit `content.json` (must stay valid JSON; no comments, no trailing commas). Sections: `site`, `nav`, `hero`, `about`, `tools`, `projects`, `blogs`, `certifications`, `contact`, `footer`. Use `\n` in `hero.heading` for a line break. Empty URLs hide their buttons; missing images hide gracefully.

- **Projects** — add an object to `projects.items`. Set `featured: true` for the large showcase; others appear under "More Creations".
- **Blogs** — add an object to `blogs.items` (`date` as `YYYY-MM-DD`). Without a `url` the post shows no link. Set `blogs.viewAllUrl` to show "View All Articles".
- **Certifications** — add to `certifications.items`. The "View Certificate" button appears when `credentialUrl` is set.
- **Tools** — add to `tools.items`; `category` groups them. `level`: Beginner, Intermediate, Advanced, Expert. `icon` is optional (an SVG path, otherwise the initial is shown).
- **Images** — drop files into the matching `assets/images/` folder and update the path in `content.json`. Recommended: WebP/JPEG, projects ~1600px wide, under 300 KB.

## Samurai 3D model
By default a stylised procedural samurai is rendered (no external asset needed). To use your own model, place a licensed, optimised `.glb` (ideally < 5 MB, Draco/meshopt compressed) in `assets/models/samurai/` and set:
```
"hero": { "model": "assets/models/samurai/samurai.glb", "modelHeight": 3.6, "modelRotationY": 0, "modelCredit": "Credit line if your licence requires it" }
```
The model is auto-centred and scaled to `modelHeight` (scene units); use `modelRotationY` (degrees) if it faces the wrong way, and `modelCredit` for licence attribution (shown in the footer). If the GLB has animations, the first clip plays as the idle loop. Avoid Draco-compressed files (no Draco decoder is included). Check the model's licence (e.g. CC-BY needs attribution). If loading fails, the built-in figure stays.

## Contact form
The form validates client-side and **will not claim success unless a service is connected.** Set `contact.formEndpoint` to a URL accepting a JSON POST (e.g. Formspree, Web3Forms, or your own API). Until then, it offers a `mailto:` fallback.

## Performance & accessibility
Reduced-motion is respected, rendering pauses when the tab is hidden, mobile gets fewer particles and lower pixel ratio, and a static gradient replaces the canvas if WebGL is unavailable.

## Models in this build
- `hero.model` (`spiderman.glb`): the banner figure. It also roams the page: it peeks in from alternating side edges per section and leaps across between sections (desktop only; on mobile or reduced-motion it stays in the hero and fades out on scroll). Tune the spots in `spot()` and the transition in `place()` inside `scripts.js`.
- `about.model` (`miles.glb`): shown in the About portrait box. `about.modelFocusY` and `about.modelDistance` control the chest crop. Delete `about.model` to fall back to the profile image.
