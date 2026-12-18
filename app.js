"use strict";

document.documentElement.classList.add("js");
const byId = (id) => document.getElementById(id);
const moodById = (id) => moods.find((mood) => mood.id === id);
const storageKey = "vibe-picker-saved-v1";
const lastAudioKey = "vibe-picker-last-audio-v1";
const lastSpotifyKey = "vibe-picker-last-spotify-v1";
const volumeKey = "vibe-picker-volume-v1";
const currentMood = moodById(document.body.dataset.mood);
let saved = readSaved();
let currentIndex = currentMood ? indexFromUrl(currentMood) : 0;
let currentTrack = currentMood ? trackFromUrl(currentMood) : 0;
const radio = currentMood ? new VibeRadio() : null;
let playback = "ready";
let radioBusy = false;
let toastTimer;

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

function validMix(item) {
  const mood = item && moodById(item.mood);
  return Boolean(mood && Number.isInteger(item.index) && item.index >= 0 && item.index < mood.mixes.length &&
    (item.track === undefined || (Number.isInteger(item.track) && item.track >= 0 && item.track < audioTracks[mood.id].length)));
}

function readSaved() {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(items)) return [];
    const seen = new Set();
    const result = [];
    items.forEach((item) => {
      if (!validMix(item)) return;
      const track = item.track === undefined ? item.index % audioTracks[item.mood].length : item.track;
      const key = `${item.mood}:${item.index}:${track}`;
      if (seen.has(key)) return;
      seen.add(key);
      result.push({ mood: item.mood, index: item.index, track });
    });
    return result;
  } catch (_) { return []; }
}

function writeSaved(next) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
    saved = next;
    return true;
  } catch (_) {
    toast("Browser storage is unavailable");
    return false;
  }
}

function toast(message) {
  const element = byId("toast");
  element.textContent = message;
  element.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { element.hidden = true; }, 2500);
}

function indexFromUrl(mood) {
  const value = new URLSearchParams(window.location.search).get("mix");
  const index = Number(value);
  return value !== null && String(index) === value && Number.isInteger(index) && index >= 0 && index < mood.mixes.length ? index : 0;
}

function lastTracks() {
  try {
    const value = JSON.parse(localStorage.getItem(lastAudioKey) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch (_) { return {}; }
}

function rememberTrack(mood, track) {
  try {
    const last = lastTracks();
    last[mood] = track;
    localStorage.setItem(lastAudioKey, JSON.stringify(last));
  } catch (_) { /* Random selection still works without storage. */ }
}

function randomTrack(mood, exclude) {
  const tracks = audioTracks[mood];
  const previous = exclude === undefined ? lastTracks()[mood] : exclude;
  const choices = tracks.map((_, index) => index).filter((index) => index !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

function trackFromUrl(mood) {
  const value = new URLSearchParams(window.location.search).get("track");
  const index = Number(value);
  const valid = value !== null && String(index) === value && Number.isInteger(index) && index >= 0 && index < audioTracks[mood.id].length;
  const track = valid ? index : randomTrack(mood.id);
  rememberTrack(mood.id, track);
  return track;
}

function randomSpotifyPicks() {
  const choices = spotifyPlaylists[currentMood.id];
  let previous;
  let last = {};
  try {
    const stored = JSON.parse(localStorage.getItem(lastSpotifyKey) || "{}");
    if (stored && typeof stored === "object" && !Array.isArray(stored)) last = stored;
    previous = last[currentMood.id];
  } catch (_) { /* Picks still work without storage. */ }
  const firstChoices = choices.filter((item) => item[1] !== previous);
  const first = firstChoices[Math.floor(Math.random() * firstChoices.length)];
  const remaining = choices.filter((item) => item[1] !== first[1]);
  const second = remaining[Math.floor(Math.random() * remaining.length)];
  const cards = document.querySelectorAll("#spotify-list .spotify-pick");
  [first, second].forEach((item, index) => {
    const card = cards[index];
    card.href = `https://open.spotify.com/playlist/${item[1]}`;
    card.setAttribute("aria-label", `Open ${item[0]} on Spotify`);
    card.querySelector("strong").textContent = item[0];
  });
  try {
    last[currentMood.id] = first[1];
    localStorage.setItem(lastSpotifyKey, JSON.stringify(last));
  } catch (_) { /* Picks still work without storage. */ }
}

function readVolume() {
  try {
    const value = localStorage.getItem(volumeKey);
    const volume = Number(value);
    return value !== null && Number.isFinite(volume) && volume >= 0 && volume <= 100 ? volume : 65;
  } catch (_) { return 65; }
}

function updateUrl() {
  try {
    const url = new URL(window.location.href);
    if (currentIndex === 0) url.searchParams.delete("mix");
    else url.searchParams.set("mix", String(currentIndex));
    url.searchParams.delete("track");
    history.replaceState(null, "", url);
  } catch (_) { /* The mix still works if the browser cannot update the URL. */ }
}

function isSaved(mood, index, track) {
  return saved.some((item) => item.mood === mood && item.index === index && item.track === track);
}

function updateCount() {
  const count = byId("saved-count");
  count.textContent = saved.length;
  count.hidden = saved.length === 0;
}

function updateSaveButton() {
  if (!currentMood) return;
  const active = isSaved(currentMood.id, currentIndex, currentTrack);
  const button = byId("save-mix");
  button.innerHTML = `${icon(active ? "check" : "bookmark")} <span>${active ? "Saved" : "Save vibe"}</span>`;
  button.setAttribute("aria-pressed", String(active));
}

function showMix(index) {
  currentIndex = index;
  const mix = currentMood.mixes[index];
  byId("music-title").textContent = mix[0];
  byId("music-description").textContent = mix[2];
  byId("music-link").href = `https://open.spotify.com/search/${encodeURIComponent(mix[1])}`;
  byId("activity-title").textContent = mix[3];
  byId("activity-description").textContent = mix[4];
  updateSaveButton();
}

function renderRadio() {
  if (!radio) return;
  const track = audioTracks[currentMood.id][currentTrack];
  byId("radio-heading").textContent = track[0];
  byId("radio-description").textContent = track[8];
  byId("radio-count").textContent = `${String(currentTrack + 1).padStart(2, "0")} / 0${audioTracks[currentMood.id].length}`;
  byId("radio-track").value = String(currentTrack);
  byId("radio").classList.toggle("is-playing", playback === "playing");
  const play = byId("radio-play");
  play.innerHTML = `${icon(playback === "playing" ? "pause" : "play")} <span>${playback === "playing" ? "Pause" : "Play"}</span>`;
  play.setAttribute("aria-label", playback === "playing" ? "Pause instrumental" : "Play instrumental");
  play.disabled = radioBusy;
  byId("radio-shuffle").disabled = radioBusy;
  byId("radio-track").disabled = radioBusy;
  const status = playback === "playing" ? "Playing · instrumental loop" : playback === "paused" ? "Paused" : "Ready to play";
  if (byId("radio-status").textContent !== status) byId("radio-status").textContent = status;
}

async function togglePlayback() {
  if (!radio || radioBusy) return;
  radioBusy = true;
  renderRadio();
  try {
    if (playback === "playing") {
      await radio.pause();
      playback = "paused";
    } else {
      if (playback === "paused" && radio.context) await radio.resume();
      else await radio.start(audioTracks[currentMood.id][currentTrack]);
      playback = "playing";
    }
  } catch (_) {
    radio.stop();
    playback = "ready";
    toast("Audio playback is unavailable in this browser");
  } finally {
    radioBusy = false;
    renderRadio();
  }
}

function clearPinnedTrack() {
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("track")) return;
    url.searchParams.delete("track");
    history.replaceState(null, "", url);
  } catch (_) { /* Playback works without changing the URL. */ }
}

function selectTrack(index, announce = true) {
  if (!radio || radioBusy || index === currentTrack || !audioTracks[currentMood.id][index]) return;
  const wasPlaying = playback === "playing";
  radio.stop();
  playback = "ready";
  currentTrack = index;
  rememberTrack(currentMood.id, index);
  clearPinnedTrack();
  renderRadio();
  updateSaveButton();
  if (announce) toast(`Selected ${audioTracks[currentMood.id][index][0]}`);
  if (wasPlaying) togglePlayback();
}

function renderSaved() {
  const list = byId("saved-list");
  if (!list) return;
  byId("empty-saved").hidden = saved.length > 0;
  list.innerHTML = saved.map((item, position) => {
    const mood = moodById(item.mood);
    const mix = mood.mixes[item.index];
    const track = audioTracks[mood.id][item.track];
    const art = `<svg viewBox="0 0 140 120" aria-hidden="true"><g stroke="#3d3048" stroke-width="2.2" stroke-linejoin="round">${illustrations[mood.id]}</g></svg>`;
    const suffix = `?mix=${item.index}&track=${item.track}`;
    return `<article class="saved-card" style="--card-color:${mood.color}">
      <div class="saved-art">${art}</div><div class="eyebrow">${mood.name.toUpperCase()} MIX</div>
      <h2>${track[0]}</h2><p>${mix[3]}</p>
      <div class="saved-card-actions"><a class="dark-button" href="${mood.id}.html${suffix}">Open mix ${icon("right")}</a>
      <button class="outline-button" type="button" data-remove="${position}" aria-label="Remove ${track[0]}">Remove</button></div>
    </article>`;
  }).join("");
}

async function copyColor(color) {
  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(color);
    toast(`${color} copied`);
  } catch (_) {
    const field = document.createElement("textarea");
    field.value = color;
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch (_) { /* Show the code in the status message. */ }
    field.remove();
    toast(copied ? `${color} copied` : `Color code: ${color}`);
  }
}

byId("surprise").addEventListener("click", () => {
  const choices = moods.filter((mood) => !currentMood || mood.id !== currentMood.id);
  const mood = choices[Math.floor(Math.random() * choices.length)];
  const index = Math.floor(Math.random() * mood.mixes.length);
  window.location.assign(`${mood.id}.html${index ? "?mix=" + index : ""}`);
});

if (currentMood) {
  randomSpotifyPicks();
  byId("spotify-shuffle").addEventListener("click", () => {
    randomSpotifyPicks();
    toast("Spotify picks refreshed");
  });
  radio.setVolume(readVolume() / 100);
  byId("radio-volume").value = Math.round(radio.volume * 100);
  renderRadio();
  showMix(currentIndex);
  byId("radio-play").addEventListener("click", togglePlayback);
  byId("radio-shuffle").addEventListener("click", () => selectTrack(randomTrack(currentMood.id, currentTrack)));
  byId("radio-track").addEventListener("change", (event) => selectTrack(Number(event.target.value)));
  byId("radio-volume").addEventListener("input", (event) => radio.setVolume(Number(event.target.value) / 100));
  byId("radio-volume").addEventListener("change", (event) => {
    try { localStorage.setItem(volumeKey, event.target.value); } catch (_) { /* Volume still works for this page. */ }
  });
  byId("remix").addEventListener("click", () => {
    if (radioBusy) return;
    const choices = currentMood.mixes.map((_, index) => index).filter((index) => index !== currentIndex);
    showMix(choices[Math.floor(Math.random() * choices.length)]);
    selectTrack(randomTrack(currentMood.id, currentTrack), false);
    updateUrl();
    toast("Mix refreshed");
  });
  byId("save-mix").addEventListener("click", () => {
    const active = isSaved(currentMood.id, currentIndex, currentTrack);
    const next = active
      ? saved.filter((item) => item.mood !== currentMood.id || item.index !== currentIndex || item.track !== currentTrack)
      : [...saved, { mood: currentMood.id, index: currentIndex, track: currentTrack }];
    if (!writeSaved(next)) return;
    updateCount();
    updateSaveButton();
    toast(active ? "Removed from saved vibes" : "Vibe saved");
  });
  byId("mix-content").addEventListener("click", (event) => {
    const button = event.target.closest("[data-color]");
    if (button) copyColor(button.dataset.color);
  });
  window.addEventListener("popstate", () => showMix(indexFromUrl(currentMood)));
  window.addEventListener("pagehide", () => {
    radio.stop();
    playback = "ready";
  });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    randomSpotifyPicks();
    if (!new URLSearchParams(window.location.search).has("track")) {
      selectTrack(randomTrack(currentMood.id, currentTrack), false);
    }
    renderRadio();
  });
}

if (byId("saved-list")) {
  byId("saved-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    const next = saved.filter((_, index) => index !== Number(button.dataset.remove));
    if (!writeSaved(next)) return;
    updateCount();
    renderSaved();
    toast("Removed from saved vibes");
    const nextButton = byId("saved-list").querySelector("button") || document.querySelector("#empty-saved a");
    if (nextButton) nextButton.focus();
  });
}

window.addEventListener("storage", (event) => {
  if (event.key !== storageKey && event.key !== null) return;
  saved = readSaved();
  updateCount();
  updateSaveButton();
  renderSaved();
});

updateCount();
renderSaved();
