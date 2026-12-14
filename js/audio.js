/**
 * Romantic Midnight Audio Engine — "Raataan Lambiyan" Instrumental
 * ----------------------------------------------------------------
 * Uses a hardware-clock Web Audio lookahead scheduler (`ctx.currentTime`)
 * so playback is completely smooth with zero jitter or stuttering while
 * scrolling or animating on Android and desktop browsers.
 */
(function () {
  const N = {
    Eb3: 155.56,
    F3: 174.61,
    G3: 196.00,
    A3: 220.00,
    Bb3: 233.08,
    C4: 261.63,
    D4: 293.66,
    Eb4: 311.13,
    F4: 349.23,
    G4: 392.00,
    A4: 440.00,
    Bb4: 466.16,
    C5: 523.25,
    D5: 587.33,
    Eb5: 622.25,
    F5: 698.46,
    G5: 783.99
  };

  // ~77 BPM romantic ballad timing (in seconds per beat)
  const BEAT_SEC = 0.78;

  // Clean 8-beat (two 4/4 bars) phrases of "Raataan Lambiyan" in Bb Major
  const PHRASES = [
    {
      beats: 8,
      chords: [
        { beat: 0, bass: N.Bb3, notes: [N.D4, N.F4, N.Bb4], dur: 4.0 },
        { beat: 4, bass: N.F3, notes: [N.C4, N.F4, N.A4], dur: 4.0 }
      ],
      melody: [
        [N.Bb4, 0.0, 0.65], [N.C5, 0.5, 0.65], [N.C5, 1.0, 0.65], [N.Bb4, 1.5, 1.9],
        [N.Bb4, 4.0, 0.65], [N.C5, 4.5, 0.65], [N.C5, 5.0, 0.65], [N.Bb4, 5.5, 2.2]
      ]
    },
    {
      beats: 8,
      chords: [
        { beat: 0, bass: N.Eb3, notes: [N.G4, N.Bb4], dur: 4.0 },
        { beat: 4, bass: N.F3, notes: [N.C4, N.F4, N.A4], dur: 4.0 }
      ],
      melody: [
        [N.Bb4, 0.0, 0.65], [N.C5, 0.5, 0.65], [N.C5, 1.0, 0.65], [N.Bb4, 1.5, 1.9],
        [N.C5, 4.0, 0.85], [N.Bb4, 4.75, 0.85], [N.G4, 5.5, 2.3]
      ]
    },
    {
      beats: 8,
      chords: [
        { beat: 0, bass: N.G3, notes: [N.Bb3, N.D4, N.G4], dur: 4.0 },
        { beat: 4, bass: N.Eb3, notes: [N.G4, N.Bb4], dur: 2.0 },
        { beat: 6, bass: N.F3, notes: [N.A4, N.C5], dur: 2.0 }
      ],
      melody: [
        [N.G4, 0.0, 0.65], [N.Bb4, 0.5, 0.9], [N.Bb4, 1.25, 0.65],
        [N.C5, 1.75, 0.9], [N.C5, 2.5, 0.65], [N.D5, 3.0, 1.35],
        [N.Bb4, 4.5, 0.65], [N.G4, 5.0, 0.9], [N.G4, 5.75, 0.65], [N.Bb4, 6.25, 1.65]
      ]
    },
    {
      beats: 8,
      chords: [
        { beat: 0, bass: N.Bb3, notes: [N.D4, N.F4], dur: 4.0 },
        { beat: 4, bass: N.G3, notes: [N.D4, N.G4, N.Bb4], dur: 4.0 }
      ],
      melody: [
        [N.D5, 0.0, 0.65], [N.F5, 0.5, 0.65], [N.F5, 1.0, 0.65], [N.G5, 1.5, 1.35],
        [N.F5, 3.0, 0.65], [N.G5, 3.5, 0.65], [N.F5, 4.0, 0.65], [N.Eb5, 4.5, 0.65],
        [N.D5, 5.0, 0.65], [N.C5, 5.5, 2.2]
      ]
    },
    {
      beats: 8,
      chords: [
        { beat: 0, bass: N.Eb3, notes: [N.G4, N.Bb4], dur: 4.0 },
        { beat: 4, bass: N.F3, notes: [N.C4, N.F4, N.A4], dur: 4.0 }
      ],
      melody: [
        [N.D5, 0.0, 0.65], [N.F5, 0.5, 0.65], [N.F5, 1.0, 0.65], [N.G5, 1.5, 1.35],
        [N.F5, 3.0, 0.65], [N.G5, 3.5, 0.65], [N.F5, 4.0, 0.65], [N.Eb5, 4.5, 0.65],
        [N.D5, 5.0, 0.65], [N.C5, 5.5, 2.2]
      ]
    },
    {
      beats: 8,
      chords: [
        { beat: 0, bass: N.Bb3, notes: [N.D4, N.F4, N.Bb4], dur: 4.0 },
        { beat: 4, bass: N.Eb3, notes: [N.G4, N.Bb4], dur: 4.0 }
      ],
      melody: [
        [N.Bb4, 0.0, 0.65], [N.A4, 0.5, 0.65], [N.F4, 1.0, 1.15],
        [N.G4, 2.0, 0.65], [N.G4, 2.5, 0.65], [N.G4, 3.0, 1.35],
        [N.G4, 4.5, 0.65], [N.G4, 5.0, 0.65], [N.G4, 5.5, 2.2]
      ]
    },
    {
      beats: 8,
      chords: [
        { beat: 0, bass: N.F3, notes: [N.C4, N.F4, N.A4], dur: 4.0 },
        { beat: 4, bass: N.Bb3, notes: [N.D4, N.F4, N.Bb4], dur: 4.0 }
      ],
      melody: [
        [N.Bb4, 0.0, 0.65], [N.A4, 0.5, 0.65], [N.G4, 1.0, 0.9], [N.Eb4, 1.75, 1.15],
        [N.F4, 3.0, 0.65], [N.F4, 3.5, 0.65], [N.F4, 4.0, 1.3],
        [N.F4, 5.25, 0.65], [N.F4, 5.75, 0.65], [N.F4, 6.25, 1.9]
      ]
    }
  ];

  // Flatten phrases into a single seamless event list for sample-accurate scheduling
  const EVENTS = [];
  let TOTAL_BEATS = 0;
  PHRASES.forEach((phrase) => {
    const baseBeat = TOTAL_BEATS;
    phrase.chords.forEach((c) => {
      EVENTS.push({ type: "pad", beat: baseBeat + c.beat, freq: c.bass, dur: c.dur, gain: 0.12 });
      c.notes.forEach((n, idx) => {
        EVENTS.push({ type: "pad", beat: baseBeat + c.beat + idx * 0.04, freq: n, dur: c.dur, gain: 0.042 });
      });
    });
    phrase.melody.forEach(([freq, b, dur]) => {
      EVENTS.push({ type: "piano", beat: baseBeat + b, freq, dur, gain: 0.14 });
    });
    TOTAL_BEATS += phrase.beats;
  });
  EVENTS.sort((a, b) => a.beat - b.beat);

  const AudioEngine = {
    isPlaying: false,
    isStarting: false,
    ctx: null,
    masterGain: null,
    reverbBus: null,
    schedulerId: null,
    eventCursor: 0,
    loopStartTime: 0,
    htmlAudio: null,
    customAudioBroken: false,

    initCustomAudio() {
      const customUrl = window.PROPOSAL_CONFIG && window.PROPOSAL_CONFIG.customMusicUrl;
      if (!customUrl || this.customAudioBroken) return false;
      if (!this.htmlAudio) {
        const audio = new Audio(customUrl);
        audio.loop = true;
        audio.preload = "auto";
        audio.playsInline = true;
        audio.volume = 0.75;
        audio.addEventListener("error", () => {
          this.customAudioBroken = true;
        });
        this.htmlAudio = audio;
      }
      return true;
    },

    ensureContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;

        // Shared warm low-pass + delay reverb bus (saves CPU & prevents clicks)
        const mainFilter = this.ctx.createBiquadFilter();
        mainFilter.type = "lowpass";
        mainFilter.frequency.value = 2400;

        const delay = this.ctx.createDelay(1.0);
        delay.delayTime.value = 0.36;

        const feedback = this.ctx.createGain();
        feedback.gain.value = 0.28;

        const wetFilter = this.ctx.createBiquadFilter();
        wetFilter.type = "lowpass";
        wetFilter.frequency.value = 1350;

        const wetGain = this.ctx.createGain();
        wetGain.gain.value = 0.32;

        this.reverbBus = this.ctx.createGain();
        this.reverbBus.gain.value = 1.0;

        this.reverbBus.connect(mainFilter);
        mainFilter.connect(this.masterGain);

        mainFilter.connect(delay);
        delay.connect(wetFilter);
        wetFilter.connect(feedback);
        feedback.connect(delay);
        wetFilter.connect(wetGain);
        wetGain.connect(this.masterGain);

        this.masterGain.connect(this.ctx.destination);
      }
      return this.ctx;
    },

    schedulePiano(freq, when, durSec, peakGain) {
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const overtoneGain = this.ctx.createGain();
      const env = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, when);

      overtone.type = "sine";
      overtone.frequency.setValueAtTime(freq * 2, when);
      overtoneGain.gain.setValueAtTime(0.14, when);

      const totalDur = Math.max(0.45, durSec * 1.35);
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peakGain, when + 0.032);
      env.gain.exponentialRampToValueAtTime(peakGain * 0.45, when + totalDur * 0.45);
      env.gain.exponentialRampToValueAtTime(0.0001, when + totalDur);

      osc.connect(env);
      overtone.connect(overtoneGain);
      overtoneGain.connect(env);
      env.connect(this.reverbBus);

      osc.start(when);
      overtone.start(when);
      osc.stop(when + totalDur + 0.04);
      overtone.stop(when + totalDur + 0.04);
    },

    schedulePad(freq, when, durSec, peakGain) {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, when);

      const totalDur = durSec + 0.35;
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peakGain, when + 0.28);
      env.gain.setValueAtTime(peakGain, when + Math.max(0.3, durSec - 0.35));
      env.gain.exponentialRampToValueAtTime(0.0001, when + totalDur);

      osc.connect(env);
      env.connect(this.reverbBus);

      osc.start(when);
      osc.stop(when + totalDur + 0.04);
    },

    pumpScheduler() {
      if (!this.isPlaying || !this.ctx || this.ctx.state !== "running") return;

      const lookaheadSec = 0.75;
      const horizon = this.ctx.currentTime + lookaheadSec;

      while (true) {
        if (this.eventCursor >= EVENTS.length) {
          this.eventCursor = 0;
          this.loopStartTime += TOTAL_BEATS * BEAT_SEC;
        }

        const ev = EVENTS[this.eventCursor];
        const when = this.loopStartTime + ev.beat * BEAT_SEC;

        if (when > horizon) break;

        // Only schedule if not far in the past
        if (when >= this.ctx.currentTime - 0.05) {
          const safeWhen = Math.max(when, this.ctx.currentTime + 0.01);
          const durSec = ev.dur * BEAT_SEC;
          if (ev.type === "piano") {
            this.schedulePiano(ev.freq, safeWhen, durSec, ev.gain);
          } else {
            this.schedulePad(ev.freq, safeWhen, durSec, ev.gain);
          }
        }

        this.eventCursor += 1;
      }
    },

    async start() {
      if (this.isPlaying || this.isStarting) return this.isPlaying;
      this.isStarting = true;

      try {
        if (this.initCustomAudio()) {
          try {
            await this.htmlAudio.play();
            this.isPlaying = true;
            return true;
          } catch (_err) {
            // Keep preloaded audio intact if blocked awaiting user gesture;
            // only fall back to synth if the file itself errored.
            if (!this.customAudioBroken) {
              return false;
            }
          }
        }

        const ctx = this.ensureContext();
        if (!ctx) return false;

        try {
          if (ctx.state === "suspended") {
            await ctx.resume();
          }
        } catch (_err) {
          return false;
        }

        if (ctx.state !== "running") {
          return false;
        }

        this.isPlaying = true;
        this.eventCursor = 0;
        this.loopStartTime = ctx.currentTime + 0.06;

        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.6, now + 0.45);

        this.pumpScheduler();
        if (this.schedulerId) clearInterval(this.schedulerId);
        this.schedulerId = window.setInterval(() => this.pumpScheduler(), 120);

        return true;
      } finally {
        this.isStarting = false;
      }
    },

    stop() {
      this.isPlaying = false;
      if (this.schedulerId) {
        clearInterval(this.schedulerId);
        this.schedulerId = null;
      }

      if (this.htmlAudio) {
        this.htmlAudio.pause();
      }

      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      }
    },

    async toggle() {
      if (this.isPlaying) {
        this.stop();
        return false;
      }
      return await this.start();
    }
  };

  // Preload custom audio immediately so first tap plays with zero delay
  AudioEngine.initCustomAudio();
  window.RomanticAudio = AudioEngine;
})();
