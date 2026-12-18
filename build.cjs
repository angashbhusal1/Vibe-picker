// Run with Node.js after editing data.js to regenerate the static pages.
const fs = require("node:fs");
const path = require("node:path");
const { moods, moodThemes, illustrations } = require("./data.js");
const { audioTracks } = require("./tracks.js");
const { spotifyPlaylists } = require("./playlists.js");
const output = __dirname;
const order = ["chill", "focus", "happy", "dreamy", "energized", "reset", "cozy", "curious"];
const ordered = order.map((id) => moods.find((mood) => mood.id === id));
if (ordered.some((mood) => !mood || !moodThemes[mood.id] || !illustrations[mood.id])) throw new Error("Incomplete mood data");
const escapeText = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

const symbols = {
  flower: '<path d="M12 2.5c2.5 0 3.3 3 2.7 5.2 2-1.1 5.1-.8 6.1 1.4 1.1 2.3-.9 4.1-3.2 4.7 1.8 1.5 2.5 4.2.8 5.9-1.8 1.8-4.5 1-6.4-.7-1.8 1.7-4.5 2.5-6.3.7-1.7-1.7-1-4.4.8-5.9-2.3-.6-4.3-2.4-3.2-4.7 1-2.2 4.1-2.5 6.1-1.4C8.8 5.5 9.5 2.5 12 2.5Z" fill="currentColor"/><circle cx="12" cy="12" r="2.3" fill="#29223d"/>',
  bookmark: '<path d="M6.5 4.5h11v15l-5.5-3.7-5.5 3.7z"/>',
  shuffle: '<path d="M3 7h3c4 0 6 10 10 10h5m-3-3 3 3-3 3M3 17h3c1.7 0 3.1-1.7 4.4-4M13.6 9c.8-1.2 1.6-2 2.4-2h5m-3-3 3 3-3 3"/>',
  down: '<path d="M12 4.5v14m-6-6 6 6 6-6"/>',
  up: '<path d="M12 19.5v-14m-6 6 6-6 6 6"/>',
  right: '<path d="M4.5 12h14m-6-6 6 6-6 6"/>',
  back: '<path d="M19.5 12h-14m6-6-6 6 6 6"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  music: '<path d="M9 17V6l11-2v11M9 9l11-2"/><ellipse cx="6.5" cy="17.5" rx="2.5" ry="2"/><ellipse cx="17.5" cy="15.5" rx="2.5" ry="2"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17h1.5c1.5 0 2.2-1.6 1.3-2.7-.8-1.1-.2-2.6 1.3-2.6h1.2c2.2 0 3.2-2 3.2-4C20.5 7 16.7 3.5 12 3.5Z"/><circle cx="8" cy="9" r=".9"/><circle cx="12" cy="7.5" r=".9"/><circle cx="16" cy="9.5" r=".9"/><circle cx="7" cy="13" r=".9"/>',
  spark: '<path d="m12 2.5 2.1 7.4 7.4 2.1-7.4 2.1-2.1 7.4-2.1-7.4L2.5 12l7.4-2.1z"/>',
  external: '<path d="M13 5h6v6m0-6-9 9M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4"/>',
  check: '<path d="m4.5 12 5 5 10-10"/>',
  play: '<path d="m8 4.5 11 7.5-11 7.5z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  volume: '<path d="M4 9h4l5-4v14l-5-4H4zM16 9c2 2 2 4 0 6m2-9c4 3 4 9 0 12"/>'
};
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const sprite = `<svg class="svg-library" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${Object.entries(symbols).map(([name, shape]) => `<symbol id="i-${name}" viewBox="0 0 24 24">${shape}</symbol>`).join("")}</svg>`;
const art = (mood) => `<svg viewBox="0 0 140 120" aria-hidden="true"><g stroke="#3d3048" stroke-width="2.2" stroke-linejoin="round">${illustrations[mood.id]}</g></svg>`;
const header = (active) => `
  <header class="site-header"><div class="header-inner">
    <a class="brand" href="index.html" aria-label="Vibe Picker home"><span class="brand-mark">${icon("flower")}</span><span>Vibe Picker<span class="brand-dot">.</span></span></a>
    <nav class="main-nav" aria-label="Main navigation">
      <a class="nav-link ${active === "discover" || active === "home" ? "active" : ""}" href="index.html" ${active === "home" ? 'aria-current="page"' : ""}>Discover</a>
      <a class="nav-link saved-nav ${active === "saved" ? "active" : ""}" href="saved.html" ${active === "saved" ? 'aria-current="page"' : ""} aria-label="Saved vibes" title="Saved vibes">${icon("bookmark")}<span class="full-label">Saved vibes</span><span class="short-label">Saved</span><span class="count" id="saved-count" hidden>0</span></a>
      <button class="surprise-btn js-only" id="surprise" type="button" aria-label="Surprise me" title="Surprise me">${icon("shuffle")}<span class="full-label">Surprise me</span><span class="short-label">Surprise</span></button>
    </nav>
  </div></header>`;
const footer = `<footer class="site-footer">
  <div class="footer-brand"><span class="footer-mark">${icon("flower")}</span> Vibe Picker <span class="footer-divider">·</span> Made for the moment</div>
  <nav class="footer-links" aria-label="Footer navigation">
    <a href="index.html">Discover</a><a href="saved.html">Saved vibes</a><a href="audio-notes.html">Audio notes</a><a href="#page-top">Back to top</a>
  </nav>
</footer>`;
function page({ title, description, pageType, moodId = "", active, content }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f7f5ee">
  <meta name="description" content="${escapeText(description)}">
  <title>${escapeText(title)} — Vibe Picker</title>
  <link rel="icon" href="mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="styles.css">
  <script src="data.js" defer></script>
  <script src="tracks.js" defer></script>
  <script src="playlists.js" defer></script>
  <script src="audio.js" defer></script>
  <script src="app.js" defer></script>
  <script src="interactions.js" defer></script>
  <script src="scroll.js" defer></script>
</head>
<body data-page="${pageType}" ${moodId ? 'data-mood="' + moodId + '"' : ""}>
  <a class="skip-link" href="#main-content">Skip to content</a>
  <div class="reading-progress" aria-hidden="true"><span></span></div>
  <div id="page-top" tabindex="-1"></div>
  ${sprite}
  ${header(active)}
  <main class="page-shell" id="main-content" tabindex="-1">
    ${content}
    ${footer}
  </main>
  <a class="back-to-top" href="#page-top" aria-label="Back to top" hidden>${icon("up")} <span>Top</span></a>
  <div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
</body>
</html>
`;
}
function card(mood, index) {
  return `<a class="mood-card" href="${mood.id}.html" style="--card-color:${mood.color}">
    <span class="card-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
    ${index >= 6 ? '<span class="new-tag">NEW</span>' : ""}
    <span class="card-art">${art(mood)}</span>
    <span class="card-copy"><strong>${mood.name}</strong><small>${escapeText(mood.subtitle)}</small></span>
    <span class="card-arrow" aria-hidden="true">${icon("right")}</span>
  </a>`;
}
const home = `
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero-art" aria-hidden="true"></div>
    <div class="hero-content">
      <div class="eyebrow hero-eyebrow"><span class="live-dot"></span> YOUR MOOD STUDIO</div>
      <h1 id="hero-title">Find your <em>vibe.</em></h1>
      <p>Pick a mood. Get a matching soundtrack, color palette, and something fun to do.</p>
      <a class="hero-button" href="#mood-board">Explore moods ${icon("down")}</a>
    </div>
  </section>
  <section class="mood-section" id="mood-board" aria-labelledby="mood-title">
    <div class="section-heading"><div><div class="eyebrow section-eyebrow"><span class="eyebrow-line"></span> MOOD BOARD</div>
      <h2 id="mood-title">Pick your mood</h2><p>Choose the one that feels right today.</p></div>
      <span class="mood-count">${icon("grid")} 8 moods</span>
    </div>
    <div class="mood-grid">${ordered.map(card).join("\n")}</div>
  </section>`;

function mixMarkup(mood, index) {
  const mix = mood.mixes[index];
  return `<div class="mix-grid">
    <article class="mix-card music-card"><span class="mix-icon">${icon("music")}</span>
      <div class="eyebrow">SPOTIFY SEARCH</div><h3 id="music-title">${escapeText(mix[0])}</h3>
      <p id="music-description">${escapeText(mix[2])}</p>
      <a id="music-link" class="text-link" href="https://open.spotify.com/search/${encodeURIComponent(mix[1])}" target="_blank" rel="noopener noreferrer">Explore on Spotify ${icon("external")}</a>
    </article>
    <article class="mix-card palette-card"><span class="mix-icon">${icon("palette")}</span>
      <div class="eyebrow">COLOR PALETTE</div><h3>${escapeText(mood.paletteName)}</h3>
      <div class="swatches" id="swatches">${mood.colors.map((color) => `<button class="swatch js-copy" type="button" data-color="${color}" aria-label="Copy ${color}"><span class="swatch-color" style="background:${color}"></span><span class="swatch-code">${color}</span></button>`).join("")}</div>
      <p class="small-note">Select a color to copy its hex code.</p>
    </article>
    <article class="mix-card activity-card"><span class="mix-icon">${icon("spark")}</span>
      <div class="eyebrow">TRY THIS</div><h3 id="activity-title">${escapeText(mix[3])}</h3>
      <p id="activity-description">${escapeText(mix[4])}</p>
    </article>
  </div>`;
}
function radioMarkup(mood) {
  const tracks = audioTracks[mood.id];
  const track = tracks[0];
  const bars = [8, 15, 10, 22, 13, 19, 27, 12, 20, 15, 24, 11, 17, 8];
  return `<section class="radio-panel" id="radio" aria-labelledby="radio-heading">
    <div class="radio-disc" aria-hidden="true"><span>${icon("music")}</span></div>
    <div class="radio-info">
      <div class="eyebrow section-eyebrow"><span class="eyebrow-line"></span> MOOD RADIO <span class="radio-count" id="radio-count">01 / 0${tracks.length}</span></div>
      <h2 id="radio-heading">${escapeText(track[0])}</h2>
      <p id="radio-description">${escapeText(track[8])}</p>
      <div class="radio-meter" aria-hidden="true">${bars.map((height, i) => `<span style="--bar:${height}px;--delay:${i * -0.09}s"></span>`).join("")}</div>
    </div>
    <div class="radio-controls">
      <button class="dark-button js-only" id="radio-play" type="button" aria-label="Play instrumental">${icon("play")} <span>Play</span></button>
      <button class="outline-button js-only" id="radio-shuffle" type="button">${icon("shuffle")} Shuffle</button>
      <span class="radio-status" id="radio-status" role="status" aria-live="polite">Ready to play</span>
    </div>
    <div class="radio-settings">
      <label class="track-select">Track <select id="radio-track" aria-label="Choose an instrumental track">${tracks.map((item, i) => `<option value="${i}">${escapeText(item[0])}</option>`).join("")}</select></label>
      <label class="volume-control">${icon("volume")} <span>Volume</span><input id="radio-volume" type="range" min="0" max="100" value="65"></label>
    </div>
    <p class="radio-credit">Synthesized in your browser · No sampled recordings · <a href="audio-notes.html">Audio notes</a></p>
    <noscript><p class="small-note">Enable JavaScript to play the original instrumental tracks.</p></noscript>
  </section>`;
}
function spotifyCard(playlist) {
  return `<a class="spotify-pick" href="https://open.spotify.com/playlist/${playlist[1]}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeText(playlist[0])} on Spotify">
    <span class="spotify-mark" aria-hidden="true">${icon("music")}</span>
    <span class="spotify-pick-text"><span class="spotify-label">SPOTIFY PLAYLIST</span><strong>${escapeText(playlist[0])}</strong></span>
    <span class="spotify-open" aria-hidden="true">${icon("external")}</span>
  </a>`;
}
function spotifyMarkup(mood) {
  return `<section class="spotify-section" aria-labelledby="spotify-title">
    <div class="section-heading"><div><div class="eyebrow section-eyebrow"><span class="eyebrow-line"></span> EXTERNAL PLAYLISTS</div>
      <h2 id="spotify-title">Spotify picks</h2><p>Two playlists picked at random for this mood.</p></div>
      <button class="outline-button js-only" id="spotify-shuffle" type="button">${icon("shuffle")} Shuffle picks</button>
    </div>
    <div class="spotify-list" id="spotify-list">${spotifyPlaylists[mood.id].slice(0, 2).map(spotifyCard).join("\n")}</div>
    <p class="small-note spotify-note">Spotify playlists are external and may contain copyrighted music. <a href="audio-notes.html">Audio notes</a></p>
  </section>`;
}
const ornament = `<svg class="scene-ornament" viewBox="0 0 400 260" aria-hidden="true">
  <g fill="none" stroke="currentColor" stroke-width="1.2">
    <ellipse cx="200" cy="130" rx="150" ry="98" transform="rotate(-16 200 130)"/>
    <ellipse cx="200" cy="130" rx="127" ry="81" transform="rotate(-16 200 130)" stroke-dasharray="3 6"/>
    <ellipse cx="200" cy="130" rx="105" ry="65" transform="rotate(-16 200 130)"/>
  </g>
  <g fill="currentColor"><path d="m59 48 2 7 7 2-7 2-2 7-2-7-7-2 7-2zM341 180l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM316 39l1.5 4.5L322 45l-4.5 1.5L316 51l-1.5-4.5L310 45l4.5-1.5z"/><circle cx="87" cy="200" r="2"/><circle cx="361" cy="80" r="2"/></g>
</svg>`;
function moodPage(mood, index) {
  const theme = moodThemes[mood.id];
  const related = [1, 2, 3].map((offset) => ordered[(index + offset) % ordered.length]);
  return `
  <div class="mood-page" style="--theme-dark:${theme.dark};--theme-mid:${theme.mid};--theme-accent:${theme.accent};--theme-soft:${mood.color}">
    <a class="back-link" href="index.html#mood-board">${icon("back")} All moods</a>
    <section class="mood-hero" aria-labelledby="mood-hero-title">
      <div class="mood-hero-copy"><div class="eyebrow hero-eyebrow"><span class="live-dot"></span> VIBE ${String(index + 1).padStart(2, "0")} / 08</div>
        <h1 id="mood-hero-title">${mood.name} <em>vibes.</em></h1>
        <p>${escapeText(theme.intro)}</p><a class="hero-button" href="#radio">Explore this vibe ${icon("down")}</a>
      </div>
      <div class="mood-scene" aria-hidden="true">${ornament}<div class="scene-art">${art(mood)}</div><span class="scene-caption">${escapeText(theme.scene)}</span></div>
    </section>
    ${radioMarkup(mood)}
    ${spotifyMarkup(mood)}
    <section class="mix-section" id="mix" aria-labelledby="mix-title">
      <div class="section-heading mix-heading"><div><div class="eyebrow section-eyebrow"><span class="eyebrow-line"></span> YOUR MIX</div>
        <h2 id="mix-title">Your ${mood.name.toLowerCase()} mix</h2><p>A soundtrack, palette, and activity for this mood.</p></div>
        <div class="mix-actions">
          <button class="outline-button js-only" id="remix" type="button">${icon("shuffle")} Remix</button>
          <button class="dark-button js-only" id="save-mix" type="button" aria-pressed="false">${icon("bookmark")} <span>Save vibe</span></button>
        </div>
      </div>
      <div id="mix-content">${mixMarkup(mood, 0)}</div>
      <noscript><p class="small-note">Enable JavaScript to remix, save vibes, and copy colors.</p></noscript>
    </section>
    <section class="related-section" aria-labelledby="related-title">
      <div class="section-heading"><div><div class="eyebrow section-eyebrow"><span class="eyebrow-line"></span> KEEP EXPLORING</div>
        <h2 id="related-title">More moods</h2></div><a class="outline-button" href="index.html#mood-board">All moods ${icon("right")}</a>
      </div>
      <div class="mood-grid related-grid">${related.map((item) => card(item, ordered.indexOf(item))).join("\n")}</div>
    </section>
  </div>`;
}
const saved = `
  <section class="saved-view" aria-labelledby="saved-title">
    <div class="section-heading"><div><div class="eyebrow section-eyebrow"><span class="eyebrow-line"></span> YOUR COLLECTION</div>
      <h1 id="saved-title">Saved vibes</h1><p>Keep your favorite mixes close by.</p></div></div>
    <div class="saved-list" id="saved-list"></div>
    <div class="empty-state" id="empty-saved"><span class="empty-icon">${icon("bookmark")}</span>
      <h2>No saved vibes yet</h2><p>Pick a mood and save a mix to build your collection.</p>
      <a class="dark-button" href="index.html#mood-board">Discover moods ${icon("right")}</a>
    </div>
    <noscript><p class="small-note">Enable JavaScript to view saved vibes in this browser.</p></noscript>
  </section>`;
const audioNotes = `
  <section class="notes-page" aria-labelledby="notes-title">
    <a class="back-link" href="index.html">${icon("back")} Vibe Picker home</a>
    <div class="eyebrow section-eyebrow"><span class="eyebrow-line"></span> SOUND CREDITS</div>
    <h1 id="notes-title">Audio notes</h1>
    <div class="notes-card">
      <h2>Mood Radio</h2>
      <p>The radio arrangements are generated in the browser from original note patterns, oscillators, and synthesized noise. They contain no sampled songs or third-party recordings.</p>
      <p>To the extent permitted by law, the original musical arrangements and generated radio audio are dedicated to the public domain under <a href="https://creativecommons.org/publicdomain/zero/1.0/legalcode" target="_blank" rel="noopener noreferrer">CC0 1.0 Universal</a>. This dedication excludes the site code, artwork, and third-party music.</p>
      <p>Copyright rules vary by jurisdiction. No warranty is made about rights held by others.</p>
    </div>
    <div class="notes-card">
      <h2>Spotify playlists</h2>
      <p>These links open playlists on Spotify. Their music belongs to the respective rights holders and is outside the radio audio dedication. Spotify describes its service as for <a href="https://support.spotify.com/us/article/spotify-public-commercial-use/" target="_blank" rel="noopener noreferrer">personal, non-commercial use</a>.</p>
    </div>
  </section>`;
function write(name, contents) { fs.writeFileSync(path.join(output, name), contents, "utf8"); }
write("index.html", page({ title: "Your mood studio", description: "Pick a mood and discover a matching soundtrack, color palette, and activity.", pageType: "home", active: "home", content: home }));
write("saved.html", page({ title: "Saved vibes", description: "Your collection of saved Vibe Picker mixes.", pageType: "saved", active: "saved", content: saved }));
write("audio-notes.html", page({ title: "Audio notes", description: "Sources and usage notes for Vibe Picker audio.", pageType: "notes", active: "", content: audioNotes }));
ordered.forEach((mood, index) => write(`${mood.id}.html`, page({
  title: `${mood.name} vibes`, description: moodThemes[mood.id].intro, pageType: "mood", moodId: mood.id, active: "discover", content: moodPage(mood, index)
})));
