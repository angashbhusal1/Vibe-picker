// Original instrumental arrangements. Notes use MIDI pitches and scale degrees.
const audioTracks = {
  chill: [
    ["Tidal Linen", 72, 50, "dorian", [0, 3, 1, 4], "felt", "shore", 0, "Mellow keys over a lazy coastal pulse."],
    ["Blue Hour Drift", 68, 48, "major", [0, 5, 3, 4], "glass", "float", 2, "Airy bell tones and soft, spacious chords."],
    ["Saltwater Tape", 78, 53, "mixolydian", [0, 6, 3, 0], "pluck", "dust", 4, "Warm plucks with a gentle, swung beat."],
    ["Distant Harbor", 74, 55, "dorian", [0, 1, 3, 0], "warm", "shore", 1, "Rounded synth notes with a slow sway."],
    ["Quiet Current", 66, 48, "lydian", [0, 1, 4, 0], "keys", "float", 5, "Light keys floating over a bright haze."]
  ],
  focus: [
    ["Desk Lamp", 92, 48, "dorian", [0, 3, 0, 4], "pluck", "steady", 1, "A steady plucked pattern for concentrated work."],
    ["Graph Paper", 96, 50, "major", [0, 4, 5, 3], "keys", "steady", 3, "Clean keys and a measured bass pulse."],
    ["Flow Circuit", 100, 52, "minor", [0, 5, 2, 6], "warm", "pulse", 4, "A repeating synth line with even momentum."],
    ["Pencil Lines", 88, 55, "lydian", [0, 1, 4, 0], "glass", "steady", 0, "Small bright notes over restrained rhythms."],
    ["Deep Interval", 84, 45, "dorian", [0, 3, 4, 0], "felt", "dust", 5, "Soft keys and a low, unhurried groove."]
  ],
  happy: [
    ["Peach Parade", 112, 60, "major", [0, 3, 5, 4], "pluck", "bounce", 2, "Sunny plucks with a buoyant rhythm."],
    ["Lemon Pocket", 106, 55, "mixolydian", [0, 6, 3, 0], "keys", "bounce", 5, "Bouncy keys with a playful melody."],
    ["Daylight Skip", 118, 57, "major", [0, 5, 3, 4], "glass", "pulse", 0, "Bright chimes and an upbeat pulse."],
    ["Cherry Steps", 110, 60, "lydian", [0, 1, 4, 0], "felt", "bounce", 4, "Warm piano tones with a cheerful skip."],
    ["Confetti Keys", 120, 62, "major", [0, 4, 3, 0], "retro", "dance", 1, "Colorful synth chords and lively beats."]
  ],
  dreamy: [
    ["Velvet Clouds", 62, 50, "lydian", [0, 1, 4, 0], "glass", "float", 2, "Shimmering bells over drifting harmonies."],
    ["Moon Garden", 68, 48, "dorian", [0, 3, 1, 0], "warm", "float", 5, "Soft synth swells with a nocturnal feel."],
    ["Silver Window", 64, 55, "major", [0, 5, 3, 0], "felt", "haze", 0, "Gentle keys with long, airy tails."],
    ["Lavender Orbit", 70, 53, "lydian", [0, 4, 1, 0], "keys", "haze", 4, "Floating notes and quiet, spacious echoes."],
    ["Midnight Silk", 60, 45, "minor", [0, 5, 2, 0], "warm", "float", 1, "Deep, soft tones for late-night daydreams."]
  ],
  energized: [
    ["Citrus Drive", 128, 48, "minor", [0, 5, 2, 6], "retro", "dance", 3, "Driving synths with a four-beat pulse."],
    ["Neon Steps", 124, 50, "dorian", [0, 3, 4, 0], "pluck", "dance", 1, "Fast plucks and a crisp dance rhythm."],
    ["Voltage Bloom", 132, 52, "minor", [0, 6, 5, 6], "warm", "pulse", 4, "A punchy low end and bright synth movement."],
    ["Quick Circuit", 126, 55, "mixolydian", [0, 6, 3, 0], "retro", "dance", 0, "A lively retro pulse for getting moving."],
    ["Sunset Sprint", 130, 57, "minor", [0, 5, 3, 4], "keys", "bounce", 5, "Rapid keys over an energetic beat."]
  ],
  reset: [
    ["Fresh Air", 70, 53, "major", [0, 3, 0, 4], "felt", "haze", 0, "Gentle keys and a spacious, steady pace."],
    ["Morning Fern", 76, 55, "lydian", [0, 1, 4, 0], "pluck", "shore", 2, "Soft plucks with a light morning pulse."],
    ["Still Water", 64, 48, "major", [0, 5, 3, 0], "glass", "float", 5, "Clear bell notes for a quiet reset."],
    ["Soft Moss", 72, 50, "dorian", [0, 3, 1, 0], "warm", "haze", 1, "Warm synth tones with room to breathe."],
    ["Clear Meadow", 78, 57, "major", [0, 4, 3, 0], "keys", "shore", 4, "Light keys with a calm, open melody."]
  ],
  cozy: [
    ["Cinnamon Room", 76, 48, "dorian", [0, 3, 1, 4], "felt", "dust", 1, "Mellow café keys with a soft, swung rhythm."],
    ["Wool Blanket", 70, 50, "major", [0, 5, 3, 4], "warm", "haze", 4, "Warm chords and a slow, comforting melody."],
    ["Tea Steam", 80, 53, "dorian", [0, 1, 3, 0], "keys", "dust", 0, "Gentle keys over a relaxed brushed pulse."],
    ["Window Seat", 68, 55, "lydian", [0, 4, 1, 0], "glass", "float", 5, "Quiet chimes and soft background harmonies."],
    ["Fireside Notes", 78, 45, "minor", [0, 5, 3, 4], "pluck", "shore", 3, "Round plucked tones for a snug evening."]
  ],
  curious: [
    ["Open Compass", 98, 50, "lydian", [0, 1, 4, 0], "glass", "bounce", 3, "Playful chimes with an exploratory rhythm."],
    ["Pocket Atlas", 92, 48, "dorian", [0, 3, 1, 4], "pluck", "dust", 2, "Wandering plucks over a lightly swung beat."],
    ["New Trail", 104, 55, "mixolydian", [0, 6, 3, 0], "keys", "bounce", 5, "Curious key phrases with a springy bass."],
    ["Hidden Page", 86, 53, "lydian", [0, 4, 1, 0], "felt", "steady", 0, "Thoughtful piano notes with surprising turns."],
    ["Field Notes", 100, 57, "major", [0, 5, 1, 4], "warm", "pulse", 4, "A steady synth pattern for exploring ideas."]
  ]
};

if (typeof module !== "undefined" && module.exports) module.exports = { audioTracks };
