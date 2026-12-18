// A small Web Audio instrument. All notes and textures are generated locally.
const radioScales = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11]
};
const radioVoices = {
  felt:  { wave: "triangle", overtone: 2, amount: .18, attack: .012, decay: .18, sustain: .28, release: .24, cutoff: 3200 },
  keys:  { wave: "triangle", overtone: 2, amount: .25, attack: .015, decay: .23, sustain: .35, release: .28, cutoff: 4400 },
  glass: { wave: "sine", overtone: 2.01, amount: .32, attack: .018, decay: .3, sustain: .16, release: .55, cutoff: 7000 },
  pluck: { wave: "triangle", overtone: 3, amount: .17, attack: .008, decay: .13, sustain: .12, release: .18, cutoff: 2800 },
  warm:  { wave: "sine", overtone: 1.003, amount: .35, attack: .10, decay: .20, sustain: .7, release: .4, cutoff: 2100 },
  retro: { wave: "sawtooth", overtone: 1.006, amount: .20, attack: .025, decay: .12, sustain: .52, release: .16, cutoff: 1700 },
  sub:   { wave: "sine", overtone: 2, amount: .16, attack: .018, decay: .10, sustain: .65, release: .11, cutoff: 850 }
};
const radioGrooves = {
  float:  { kick: [], snare: [], hat: [], bass: [0], chord: [0], hold: .94, swing: 0, reverb: .36 },
  haze:   { kick: [0], snare: [], hat: [5], bass: [0, 4], chord: [0], hold: .86, swing: .02, reverb: .31 },
  shore:  { kick: [0, 5], snare: [4], hat: [1, 3, 5, 7], bass: [0, 4, 6], chord: [0], hold: .72, swing: .12, reverb: .25 },
  dust:   { kick: [0, 3, 6], snare: [4], hat: [1, 3, 5, 7], bass: [0, 3, 6], chord: [0, 4], hold: .35, swing: .22, reverb: .20 },
  steady: { kick: [0, 4], snare: [2, 6], hat: [1, 3, 5, 7], bass: [0, 4], chord: [0, 4], hold: .38, swing: 0, reverb: .16 },
  bounce: { kick: [0, 4, 6], snare: [2, 6], hat: [1, 3, 5, 7], bass: [0, 3, 4, 6], chord: [0, 3, 6], hold: .23, swing: .06, reverb: .18 },
  pulse:  { kick: [0, 2, 4, 6], snare: [2, 6], hat: [1, 3, 5, 7], bass: [0, 2, 4, 6], chord: [0, 4], hold: .30, swing: 0, reverb: .18 },
  dance:  { kick: [0, 2, 4, 6], snare: [2, 6], hat: [1, 3, 5, 7], bass: [1, 3, 5, 7], chord: [0, 3, 6], hold: .20, swing: 0, reverb: .16 }
};
const radioMotifs = [
  [0, -1, 2, -1, 4, -1, 2, -1],
  [0, 2, -1, 4, -1, 2, 1, -1],
  [4, -1, 2, -1, 0, -1, 2, -1],
  [0, -1, 4, 2, -1, 4, 5, -1],
  [2, -1, 0, 2, 4, -1, 1, -1],
  [0, -1, -1, 2, 4, -1, 6, -1]
];

class VibeRadio {
  constructor() {
    this.context = null;
    this.timer = null;
    this.volume = .65;
  }

  async start(track) {
    this.stop();
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error("Audio playback is unavailable in this browser.");
    const context = new AudioContextClass();
    this.context = context;
    this.track = track;
    this.groove = radioGrooves[track[6]];
    this.stepDuration = 30 / track[1];
    this.step = 0;
    this.makeGraph();
    await context.resume();
    if (this.context !== context) return;
    this.nextTime = context.currentTime + .06;
    this.tick();
    this.timer = setInterval(() => this.tick(), 70);
  }

  async pause() {
    if (this.context && this.context.state === "running") await this.context.suspend();
  }

  async resume() {
    if (this.context && this.context.state === "suspended") await this.context.resume();
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
    const context = this.context;
    this.context = null;
    if (context && context.state !== "closed") context.close().catch(() => {});
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.context && this.master) {
      this.master.gain.setTargetAtTime(this.volume * .85, this.context.currentTime, .025);
    }
  }

  makeGraph() {
    const context = this.context;
    this.bus = context.createGain();
    this.master = context.createGain();
    this.master.gain.value = this.volume * .85;
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 18;
    compressor.ratio.value = 3;
    compressor.attack.value = .008;
    compressor.release.value = .18;
    this.bus.connect(this.master);
    this.master.connect(compressor);
    compressor.connect(context.destination);

    const convolver = context.createConvolver();
    const length = Math.floor(context.sampleRate * 1.45);
    const impulse = context.createBuffer(2, length, context.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3.2);
      }
    }
    convolver.buffer = impulse;
    const wet = context.createGain();
    wet.gain.value = this.groove.reverb;
    this.bus.connect(convolver);
    convolver.connect(wet);
    wet.connect(this.master);

    this.noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const noiseData = this.noise.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) noiseData[i] = Math.random() * 2 - 1;
  }

  pitch(root, degree) {
    const scale = radioScales[this.track[3]];
    const octave = Math.floor(degree / 7);
    return root + 12 * octave + scale[((degree % 7) + 7) % 7];
  }

  tone(midi, at, duration, level, voiceName, pan = 0) {
    const context = this.context;
    const voice = radioVoices[voiceName];
    const frequency = 440 * Math.pow(2, (midi - 69) / 12);
    const oscillator = context.createOscillator();
    oscillator.type = voice.wave;
    oscillator.frequency.value = frequency;
    const overtone = context.createOscillator();
    overtone.type = "sine";
    overtone.frequency.value = frequency * voice.overtone;
    const overtoneGain = context.createGain();
    overtoneGain.gain.value = voice.amount;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = voice.cutoff;
    const envelope = context.createGain();
    const panner = context.createStereoPanner ? context.createStereoPanner() : context.createGain();
    if (panner.pan) panner.pan.value = pan;
    oscillator.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(envelope);
    envelope.connect(panner);
    panner.connect(this.bus);

    const attack = Math.min(voice.attack, duration * .35);
    const decay = Math.min(voice.decay, (duration - attack) * .75);
    const end = at + duration;
    const gain = envelope.gain;
    gain.setValueAtTime(.0001, at);
    gain.linearRampToValueAtTime(level, at + attack);
    gain.exponentialRampToValueAtTime(Math.max(.0001, level * voice.sustain), at + attack + decay);
    gain.setValueAtTime(Math.max(.0001, level * voice.sustain), end);
    gain.exponentialRampToValueAtTime(.0001, end + voice.release);
    oscillator.onended = () => {
      oscillator.disconnect();
      overtone.disconnect();
      overtoneGain.disconnect();
      filter.disconnect();
      envelope.disconnect();
      panner.disconnect();
    };
    oscillator.start(at);
    overtone.start(at);
    oscillator.stop(end + voice.release + .02);
    overtone.stop(end + voice.release + .02);
  }

  drum(kind, at, level = 1) {
    const context = this.context;
    const gain = context.createGain();
    gain.connect(this.bus);
    let source;
    let filter;
    let duration;
    if (kind === "kick") {
      source = context.createOscillator();
      source.type = "sine";
      source.frequency.setValueAtTime(135, at);
      source.frequency.exponentialRampToValueAtTime(48, at + .12);
      duration = .22;
      gain.gain.setValueAtTime(.16 * level, at);
      source.connect(gain);
    } else {
      source = context.createBufferSource();
      source.buffer = this.noise;
      filter = context.createBiquadFilter();
      filter.type = kind === "snare" ? "bandpass" : "highpass";
      filter.frequency.value = kind === "snare" ? 1700 : 6500;
      filter.Q.value = .7;
      duration = kind === "snare" ? .14 : .055;
      gain.gain.setValueAtTime((kind === "snare" ? .055 : .024) * level, at);
      source.connect(filter);
      filter.connect(gain);
    }
    gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
    source.onended = () => {
      source.disconnect();
      if (filter) filter.disconnect();
      gain.disconnect();
    };
    source.start(at);
    source.stop(at + duration + .01);
  }

  scheduleStep(at) {
    const track = this.track;
    const groove = this.groove;
    const step = this.step % 8;
    const bar = Math.floor(this.step / 8);
    const phrase = Math.floor(bar / 4) % 4;
    const degree = track[4][bar % track[4].length];
    const beat = this.stepDuration;
    const chordRoot = track[2] + 12;
    if (groove.chord.includes(step)) {
      const duration = beat * 8 * groove.hold;
      const chordVoice = track[5] === "retro" ? "retro" : "warm";
      [0, 2, 4, 6].forEach((offset, index) => {
        const voicing = phrase === 2 && index === 0 ? offset + 7 : offset;
        this.tone(this.pitch(chordRoot, degree + voicing), at + index * .009, duration, phrase === 2 ? .022 : .025, chordVoice, (index - 1.5) * .22);
      });
    }
    if (groove.bass.includes(step)) {
      const bassRoot = track[2] - (track[2] >= 55 ? 24 : 12);
      const bassDegree = degree + (step === 6 && bar % 2 ? 4 : 0);
      this.tone(this.pitch(bassRoot, bassDegree), at, beat * 1.7, .105, "sub");
    }
    const motif = radioMotifs[track[7]];
    let note = motif[step];
    if (phrase === 1 && step === 3 && note < 0) note = 2;
    if (phrase === 2 && step < 2) note = -1;
    if (phrase === 2 && step === 6 && note >= 0) note += 2;
    if (phrase === 3 && step === 1) note = -1;
    if (note >= 0) {
      if (bar === 1 && step === 6) note += 2;
      if (bar === 3 && step >= 4) note = step === 4 ? 2 : 0;
      let pitch = this.pitch(track[2] + 12, degree + note);
      if (pitch > 84) pitch -= 12;
      this.tone(pitch, at + .012, beat * (track[5] === "glass" ? 1.7 : 1.35), .075, track[5], step % 2 ? .22 : -.18);
    }
    if (groove.kick.includes(step)) this.drum("kick", at, .82);
    if (groove.snare.includes(step)) this.drum("snare", at, .8);
    if (groove.hat.includes(step) && !(phrase === 2 && bar % 4 === 0 && step < 4)) this.drum("hat", at, step % 2 ? .7 : .45);
  }

  tick() {
    const context = this.context;
    if (!context || context.state !== "running") return;
    const now = context.currentTime;
    if (this.nextTime < now) {
      const missed = Math.ceil((now - this.nextTime) / this.stepDuration);
      this.step = (this.step + missed) % 128;
      this.nextTime = now + .04;
    }
    while (this.nextTime < now + .23) {
      const swung = this.step % 2 ? this.stepDuration * this.groove.swing : 0;
      this.scheduleStep(this.nextTime + swung);
      this.nextTime += this.stepDuration;
      this.step = (this.step + 1) % 128;
    }
  }
}
