"use strict";

const illustrations = {
  cozy: `<path d="M39 49h57v30c0 16-12 26-28 26S39 95 39 79z" fill="#df866d"/>
    <path d="M96 56h8c16 0 19 25 2 30l-10 2v-9l8-2c7-2 7-13 0-13h-8z" fill="#efaa84"/>
    <ellipse cx="67.5" cy="49" rx="29" ry="8" fill="#f6bd90"/><ellipse cx="67.5" cy="49" rx="22" ry="4.5" fill="#77505b"/>
    <path class="steam-lines" d="M53 35c-7-8 7-11 1-21m15 19c-7-8 7-12 1-22m15 24c-5-6 5-10 2-16" fill="none" stroke="#8c5c62" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M51 65v15c0 7 3 12 8 16" fill="none" stroke="#ffc5a3" stroke-width="3" stroke-linecap="round"/>
    <path d="m116 21 1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" fill="#ffe69a"/>`,
  curious: `<circle cx="72" cy="60" r="43" fill="#e1ab65"/><circle cx="72" cy="60" r="36" fill="#f7dfad"/>
    <circle cx="72" cy="60" r="29" fill="#f8ebc9" stroke="#aa795c" stroke-width="1.5" stroke-dasharray="2 3"/>
    <g class="compass-needle"><path d="m82 34-5 32-23 20 7-32z" fill="#db796f"/><path d="m82 34-10 26-18 26 7-32z" fill="#7b7db9"/></g>
    <circle cx="72" cy="60" r="4" fill="#f4c87d"/><path d="M72 27v5m0 56v5M39 60h5m56 0h5" fill="none" stroke-linecap="round"/>
    <path d="m116 14 1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" fill="#fff0a4"/>`,
  chill: `<g class="sun-orb"><circle cx="88" cy="38" r="22" fill="#ffad77"/><path d="M88 11v-5m22 13 4-4m1 23h6M68 19l-4-4" fill="none" stroke-linecap="round"/></g>
    <g class="wave-shapes"><path d="M10 69c15-14 27-16 44-6 16 10 24 7 38-2 14-9 25-6 39 4v20H10z" fill="#77c9ca"/>
    <path d="M10 79c14-10 29-13 44-4 15 9 27 8 40-1 13-9 24-7 37 2v16c-20 9-37 9-57 3-25-7-45-5-64 3z" fill="#4baeb6"/>
    <path d="M14 87c16-7 29-8 43-2m15 1c10 3 18 2 29-4 9-5 17-5 25-2M25 100c17-5 31-5 45-2 19 5 35 5 54-2" fill="none" stroke="#d7f6e8" stroke-width="2" stroke-linecap="round"/></g>`,
  focus: `<g class="book-stack"><g transform="rotate(-8 72 66)"><path d="M24 77l68-11 29 15-66 14-31-13z" fill="#9e81d2"/><path d="M25 77l30 12 64-12v8L55 99 25 85z" fill="#eee2c5"/><path d="M55 89v10m7-8 49-11m-48 15 46-10" fill="none" stroke-width="1.2"/>
    <path d="M20 59l71-15 31 18-72 16-30-13z" fill="#f38b70"/><path d="M21 59l29 13 71-15v8L50 81 21 67z" fill="#fff1cc"/><path d="M50 72v9m8-7 53-11" fill="none" stroke-width="1.2"/>
    <path d="M24 40l68-14 27 16-68 16z" fill="#f8ad42"/><path d="M24 40l27 13 68-15v8L51 62 24 48z" fill="#fff0c2"/><path d="M51 53v9m8-7 49-11" fill="none" stroke-width="1.2"/>
    <path d="m77 45 11-2v18l-5-3-6 6z" fill="#b897e6"/></g></g><path d="m111 12 2.5 7.5 7.5 2.5-7.5 2.5-2.5 7.5-2.5-7.5-7.5-2.5 7.5-2.5z" fill="#fff0a4"/>`,
  happy: `<g class="flower-head"><g transform="translate(72 59)">${Array.from({length: 8}, (_, i) => `<ellipse cx="0" cy="-27" rx="12" ry="20" transform="rotate(${i * 45})" fill="${i % 2 ? "#f58aab" : "#ff9fbd"}"/>`).join("")}
    <circle r="23" fill="#ffd46f"/><path d="M-12 1c2-3 5-3 7 0m10 0c2-3 5-3 7 0M-8 8c5 7 13 7 18 0" fill="none" stroke-linecap="round" stroke-width="2.7"/><circle cx="-13" cy="7" r="3" fill="#ed8d72" stroke="none"/><circle cx="14" cy="7" r="3" fill="#ed8d72" stroke="none"/></g></g>
    <path d="m121 18 1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5zM20 80l1.5 4.5L26 86l-4.5 1.5L20 92l-1.5-4.5L14 86l4.5-1.5z" fill="#fff0a4"/>`,
  dreamy: `<g class="moon-shape"><path d="M87 17c-15 3-25 17-23 33 2 17 17 28 34 25-7 11-20 18-34 16-22-3-37-22-34-44 3-20 21-34 42-32 5 0 10 1 15 2z" fill="#ffda83"/>
    <path d="M47 42c-4 12-2 24 5 33" fill="none" stroke="#fff0b0" stroke-width="3" stroke-linecap="round"/></g>
    <g class="cloud-shape"><path d="M49 88c0-8 7-14 15-14 3-11 12-17 22-15 9 1 15 7 18 14 10-2 19 4 19 13 0 7-6 12-14 12H62c-8 0-13-4-13-10z" fill="#f1dff9"/>
    <path d="M70 90c5-4 9-4 14 0m10-4c5-4 9-4 14 0" fill="none" stroke="#a685c1" stroke-width="1.5" stroke-linecap="round"/></g>
    <path d="m111 16 2.5 8 8 2.5-8 2.5-2.5 8-2.5-8-8-2.5 8-2.5zM96 39l1.5 4.5 4.5 1.5-4.5 1.5L96 51l-1.5-4.5L90 45l4.5-1.5z" fill="#fff0a4"/>`,
  energized: `<g class="bolt-shape"><path d="M81 10 35 67h28l-6 40 49-62H78z" fill="#ffdf75" stroke-width="3"/>
    <path d="m74 22-25 34h20l-4 18" fill="none" stroke="#fff2ad" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
    <path d="m113 19 2 6 6 2-6 2-2 6-2-6-6-2 6-2zM21 67l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z" fill="#fff0a4"/>
    <path d="m22 38 10 7m-5-18 9 10m69 35 12-5m-9 12 13-2" fill="none" stroke-linecap="round"/>`,
  reset: `<g class="plant-top"><path d="M70 73c0-23 3-37 15-54m-16 52c-2-21-10-35-24-47" fill="none" stroke-width="3" stroke-linecap="round"/>
    <path d="M74 44c0-17 11-28 29-31-1 18-12 30-29 31z" fill="#72b88a"/><path d="M63 47c-18-2-29-13-32-31 19 1 32 13 32 31z" fill="#94ca80"/>
    <path d="M78 62c5-16 17-22 33-21-5 16-17 23-33 21z" fill="#8fc777"/><path d="M58 62c-15 1-25-5-32-18 16-2 28 4 32 18z" fill="#72b88a"/>
    <path d="m82 37 13-15M56 39 39 23m45 34 18-10M51 57l-17-8" fill="none" stroke="#42795b" stroke-width="1.5" stroke-linecap="round"/></g>
    <path d="M45 73h51l-6 27c-1 4-4 6-8 6H59c-4 0-7-2-8-6z" fill="#ed9b7e"/><rect x="41" y="68" width="59" height="10" rx="4" fill="#f6ad8c"/><path d="m55 83 3 14" fill="none" stroke="#ffd2ad" stroke-width="3" stroke-linecap="round"/>`
};

const moods = [
  {
    id: "cozy", name: "Cozy", subtitle: "Warm and comfortable", color: "#f2c3a4", paletteName: "Cinnamon Cream",
    colors: ["#744B48", "#B56F5C", "#DB9B78", "#F1C79F", "#F8E7C9"],
    mixes: [
      ["Café Corner", "cozy cafe jazz instrumental", "Warm café jazz for a snug, unhurried moment.", "Make a cozy corner", "Grab a blanket, make a warm drink, and settle into your favorite seat."],
      ["Soft Sweater", "cozy acoustic guitar playlist", "Gentle acoustic melodies with a warm feel.", "Read a few pages", "Pick up a book or magazine and read a few pages with a warm drink nearby."],
      ["Rainy Window", "rainy day cozy piano", "Soft piano for a quiet, rainy-day atmosphere.", "Make a little ritual", "Put on a favorite mug of tea and enjoy the first few sips without distractions."]
    ]
  },
  {
    id: "curious", name: "Curious", subtitle: "Explore something new", color: "#bed5f1", paletteName: "Explorer Blue",
    colors: ["#344A78", "#627DB1", "#91B6DB", "#E9B374", "#F4DEB4"],
    mixes: [
      ["Discovery Mode", "playful instrumental discovery music", "Playful instrumental sounds for exploring a new idea.", "Follow a question", "Write down one thing you have wondered about lately and spend ten minutes learning about it."],
      ["Open Map", "adventure acoustic instrumental playlist", "Light, wandering melodies for a change of scenery.", "Take a new route", "Choose a different route through a familiar place and notice three new details."],
      ["Wonder Notes", "curious whimsical piano instrumental", "Whimsical piano notes for fresh perspectives.", "Try a creative prompt", "Pick an everyday object and imagine three surprising new uses for it."]
    ]
  },
  {
    id: "chill", name: "Chill", subtitle: "Slow down and unwind", color: "#bce7e4", paletteName: "Coastal Drift",
    colors: ["#335C67", "#62A9AF", "#A9D9D1", "#F2C6A5", "#F5E8CF"],
    mixes: [
      ["Slow Waves", "lofi chill beats", "Soft beats and mellow textures for taking it easy.", "Make a little tea break", "Put on the mix, make a warm drink, and take ten minutes to do absolutely nothing."],
      ["Golden Hour Jazz", "mellow jazz instrumental", "Warm, unhurried jazz for a quieter moment.", "Watch the light change", "Find a window and spend a few minutes noticing the colors and shadows outside."],
      ["Ocean Air", "ambient ocean sounds music", "Airy ambient sounds with a gentle coastal feel.", "Take a slow walk", "Leave your phone in your pocket and notice five sounds along the way."]
    ]
  },
  {
    id: "focus", name: "Focus", subtitle: "Get into your flow", color: "#fbe0a0", paletteName: "Golden Notes",
    colors: ["#594369", "#A17DC0", "#EBA567", "#F5D783", "#FFF0C7"],
    mixes: [
      ["Deep Work", "instrumental focus beats", "Steady instrumental beats with few distractions.", "Try a 25-minute sprint", "Pick one task, set a 25-minute timer, and work on it until the timer ends."],
      ["Quiet Keys", "minimal piano study music", "Sparse piano notes for a calm work session.", "Clear your desk", "Move everything unrelated to your next task out of sight, then begin."],
      ["Flow State", "ambient electronic focus music", "Smooth electronic layers for sustained concentration.", "Write a tiny task list", "Write down your next three steps and start with the smallest one."]
    ]
  },
  {
    id: "happy", name: "Happy", subtitle: "Turn up the sunshine", color: "#f7bfd2", paletteName: "Peach Pop",
    colors: ["#A64D78", "#F27FA1", "#FFAC88", "#FFD171", "#FFE4B7"],
    mixes: [
      ["Sunshine Pop", "feel good upbeat pop", "Bright, catchy tracks for a little mood boost.", "Have a mini dance break", "Choose a favorite upbeat song and dance through the whole thing."],
      ["Feel Good Funk", "happy funk groove playlist", "Bouncy basslines and cheerful grooves.", "Make a happy list", "Write down five small things that made you smile this week."],
      ["Daylight Indie", "upbeat indie pop playlist", "Sunny indie sounds for a lighter afternoon.", "Share a kind note", "Send someone a quick message about something you appreciate about them."]
    ]
  },
  {
    id: "dreamy", name: "Dreamy", subtitle: "Drift into daydreams", color: "#d8c8f3", paletteName: "Moonlit Lilac",
    colors: ["#46376C", "#7863A9", "#AC98D3", "#DEC7E8", "#F9D5D2"],
    mixes: [
      ["Moonlit Drift", "dreamy ambient music", "Floating soundscapes for a soft, spacious mood.", "Sketch a dream scene", "Draw an imaginary place using only a few shapes and colors."],
      ["Cloud Notes", "ethereal ambient piano", "Gentle piano and airy tones for drifting thoughts.", "Write a tiny story", "Imagine a door in the clouds and write three sentences about what is behind it."],
      ["Velvet Skies", "dream pop mellow playlist", "Hazy melodies with a gentle, shimmering feel.", "Make a color collage", "Collect three colors that feel like a dream and arrange them side by side."]
    ]
  },
  {
    id: "energized", name: "Energized", subtitle: "Move with momentum", color: "#ffbda2", paletteName: "Electric Citrus",
    colors: ["#8F405A", "#F47662", "#FFAA62", "#FFD565", "#FFF0A6"],
    mixes: [
      ["Quick Pulse", "upbeat dance electronic playlist", "Fast-moving beats for getting into motion.", "Take a movement break", "Put on one energetic track and stretch or move in a way that feels good."],
      ["Bright Beats", "upbeat energetic instrumental beats", "Punchy instrumentals for a burst of momentum.", "Do a quick tidy", "Set a five-minute timer and put away as many loose items as you can."],
      ["Neon Rush", "upbeat synthwave playlist", "Driving synths with a colorful retro pulse.", "Start your next project", "Pick one small piece of a project and spend ten minutes getting it underway."]
    ]
  },
  {
    id: "reset", name: "Reset", subtitle: "Refresh and start again", color: "#d1e6b6", paletteName: "Fresh Sprout",
    colors: ["#3C6654", "#78A879", "#AFCC91", "#DFE8B1", "#F3E4BC"],
    mixes: [
      ["Fresh Start", "calm acoustic guitar instrumental", "Light acoustic melodies for a fresh start.", "Take a mindful pause", "Take three slow breaths, relax your shoulders, and decide what matters next."],
      ["Green Space", "calm nature ambient music", "Natural textures and gentle tones for resetting.", "Refresh your space", "Open a window if you can, clear one surface, and refill your water."],
      ["Morning Reset", "gentle morning piano music", "Soft piano for easing into the next part of your day.", "Plan one small win", "Choose a single achievable task for the next hour and write it down."]
    ]
  }
];


const moodThemes = {
  chill: { dark: "#203b4b", mid: "#397e89", accent: "#bceee0", intro: "Let the pace soften. This space is for slowing down and taking a breath.", scene: "Coastal waves" },
  focus: { dark: "#463450", mid: "#a36a41", accent: "#ffe29a", intro: "Clear the noise and settle into a steady rhythm for your next task.", scene: "Stack of notebooks" },
  happy: { dark: "#572b4a", mid: "#b84f76", accent: "#ffd98c", intro: "A bright little corner for upbeat sounds and feel-good moments.", scene: "Smiling flower" },
  dreamy: { dark: "#302548", mid: "#71569d", accent: "#e2c8ff", intro: "Float somewhere between soft sounds, late-night thoughts, and imagination.", scene: "Moon and cloud" },
  energized: { dark: "#532c42", mid: "#b95747", accent: "#ffe085", intro: "Find a punchy rhythm and put that extra energy to good use.", scene: "Bright lightning" },
  reset: { dark: "#29483d", mid: "#527e5c", accent: "#d6edaa", intro: "Take a pause, refresh your space, and start the next moment gently.", scene: "Potted sprout" },
  cozy: { dark: "#51333b", mid: "#a45f4c", accent: "#ffdda7", intro: "Settle into a warm, comfortable moment with soft sounds and small comforts.", scene: "Steaming mug" },
  curious: { dark: "#283454", mid: "#496fa0", accent: "#bcdcfb", intro: "Follow a new question, take a different path, and see where your curiosity goes.", scene: "Explorer compass" }
};

if (typeof module !== "undefined" && module.exports) module.exports = { illustrations, moods, moodThemes };
