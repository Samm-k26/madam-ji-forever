/**
 * Romantic Midnight Audio Engine — "Raataan Lambiyan" Instrumental
 * ----------------------------------------------------------------
 * Default state: Muted / Off.
 * Synthesizes a gentle, dreamy felt-piano & warm pad instrumental arrangement
 * of "Raataan Lambiyan" in Bb Major (~74 BPM) using the Web Audio API,
 * with zero external audio dependencies so it works reliably on GitHub Pages
 * and Android browsers. Also supports an optional custom MP3 via config.js.
 */
(function () {
  // Note frequency table in Bb Major (Hz)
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

  // Beat duration in ms (~74 BPM romantic ballad tempo)
  const BEAT_MS = 810;

  // Phrase-by-phrase arrangement of "Raataan Lambiyan"
  // Each phrase has accompanying pad chords + timed melody notes [note, startBeat, durationBeats]
  const PHRASES = [
    {
      // "Teri meri gallan ho gayi mashoor"
      beats: 6.5,
      chords: [
        { beat: 0, bass: N.Bb3, notes: [N.D4, N.F4, N.Bb4], dur: 3.4 },
        { beat: 3.2, bass: N.F3, notes: [N.C4, N.F4, N.A4], dur: 3.4 }
      ],
      melody: [
        [N.Bb4, 0.2, 0.6], [N.C5, 0.75, 0.6], [N.C5, 1.3, 0.6], [N.Bb4, 1.85, 1.2],
        [N.Bb4, 3.2, 0.6], [N.C5, 3.75, 0.6], [N.C5, 4.3, 0.6], [N.Bb4, 4.85, 1.6]
      ]
    },
    {
      // "Kar na kabhi tu mujhe nazron se door"
      beats: 6.5,
      chords: [
        { beat: 0, bass: N.Eb3, notes: [N.G4, N.Bb4, N.Eb4], dur: 3.4 },
        { beat: 3.2, bass: N.F3, notes: [N.C4, N.F4, N.A4], dur: 3.4 }
      ],
      melody: [
        [N.Bb4, 0.2, 0.6], [N.C5, 0.75, 0.6], [N.C5, 1.3, 0.6], [N.Bb4, 1.85, 1.2],
        [N.C5, 3.2, 0.7], [N.Bb4, 3.85, 0.7], [N.G4, 4.5, 1.9]
      ]
    },
    {
      // "Kithe chali ae tu, kithe chali ae tu..."
      beats: 7.5,
      chords: [
        { beat: 0, bass: N.G3, notes: [N.Bb3, N.D4, N.G4], dur: 3.8 },
        { beat: 3.8, bass: N.Eb3, notes: [N.G4, N.Bb4], dur: 2.0 },
        { beat: 5.5, bass: N.F3, notes: [N.A4, N.C5], dur: 2.2 }
      ],
      melody: [
        [N.G4, 0.2, 0.6], [N.Bb4, 0.75, 0.8], [N.Bb4, 1.5, 0.6],
        [N.C5, 2.05, 0.8], [N.C5, 2.8, 0.6], [N.D5, 3.35, 1.2],
        [N.Bb4, 4.6, 0.6], [N.G4, 5.15, 0.7], [N.G4, 5.8, 0.55], [N.Bb4, 6.3, 1.3]
      ]
    },
    {
      // "Kaatun kaise raatan oh saawre"
      beats: 6.5,
      chords: [
        { beat: 0, bass: N.Bb3, notes: [N.D4, N.F4], dur: 3.4 },
        { beat: 3.2, bass: N.G3, notes: [N.D4, N.G4, N.Bb4], dur: 3.4 }
      ],
      melody: [
        [N.D5, 0.2, 0.55], [N.F5, 0.7, 0.55], [N.F5, 1.2, 0.55], [N.G5, 1.75, 1.1],
        [N.F5, 2.9, 0.55], [N.G5, 3.4, 0.55], [N.F5, 3.9, 0.55], [N.Eb5, 4.4, 0.55],
        [N.D5, 4.9, 0.55], [N.C5, 5.4, 1.2]
      ]
    },
    {
      // "Jiya nahi jaata sun baawre"
      beats: 6.5,
      chords: [
        { beat: 0, bass: N.Eb3, notes: [N.G4, N.Bb4], dur: 3.4 },
        { beat: 3.2, bass: N.F3, notes: [N.C4, N.F4, N.A4], dur: 3.4 }
      ],
      melody: [
        [N.D5, 0.2, 0.55], [N.F5, 0.7, 0.55], [N.F5, 1.2, 0.55], [N.G5, 1.75, 1.1],
        [N.F5, 2.9, 0.55], [N.G5, 3.4, 0.55], [N.F5, 3.9, 0.55], [N.Eb5, 4.4, 0.55],
        [N.D5, 4.9, 0.55], [N.C5, 5.4, 1.2]
      ]
    },
    {
      // "Ke raataan lambiyan lambiyan re"
      beats: 6.5,
      chords: [
        { beat: 0, bass: N.Bb3, notes: [N.D4, N.F4, N.Bb4], dur: 3.4 },
        { beat: 3.2, bass: N.Eb3, notes: [N.G4, N.Bb4], dur: 3.4 }
      ],
      melody: [
        [N.Bb4, 0.2, 0.55], [N.A4, 0.7, 0.55], [N.F4, 1.2, 0.9],
        [N.G4, 2.1, 0.5], [N.G4, 2.55, 0.5], [N.G4, 3.0, 1.0],
        [N.G4, 4.05, 0.5], [N.G4, 4.5, 0.5], [N.G4, 4.95, 1.5]
      ]
    },
    {
      // "Kate tere sangeyan sangeyan re"
      beats: 7.0,
      chords: [
        { beat: 0, bass: N.F3, notes: [N.C4, N.F4, N.A4], dur: 3.5 },
        { beat: 3.4, bass: N.Bb3, notes: [N.D4, N.F4, N.Bb4], dur: 3.8 }
      ],
      melody: [
        [N.Bb4, 0.2, 0.55], [N.A4, 0.7, 0.55], [N.G4, 1.2, 0.6], [N.Eb4, 1.75, 0.85],
        [N.F4, 2.65, 0.5], [N.F4, 3.1, 0.5], [N.F4, 3.55, 1.0],
        [N.F4, 4.6, 0.5], [N.F4, 5.05, 0.5], [N.F4, 5.5, 1.6]
      ]
    }
  ];

  const AudioEngine = {
    isPlaying: false,
    ctx: null,
    masterGain: null,
    delayNode: null,
    loopTimer: null,
    phraseIndex: 0,
    htmlAudio: null,

    initCustomAudio() {
      const customUrl = window.PROPOSAL_CONFIG && window.PROPOSAL_CONFIG.customMusicUrl;
      if (!customUrl) return false;

      if (!this.htmlAudio) {
        this.htmlAudio = new Audio(customUrl);
        this.htmlAudio.loop = true;
        this.htmlAudio.volume = 0.55;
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

        // Warm delay tail for dreamy midnight room ambience
        this.delayNode = this.ctx.createDelay(1.0);
        this.delayNode.delayTime.value = 0.34;

        const feedback = this.ctx.createGain();
        feedback.gain.value = 0.32;

        const delayFilter = this.ctx.createBiquadFilter();
        delayFilter.type = "lowpass";
        delayFilter.frequency.value = 1450;

        this.delayNode.connect(delayFilter);
        delayFilter.connect(feedback);
        feedback.connect(this.delayNode);

        this.masterGain.connect(this.ctx.destination);
        this.delayNode.connect(this.masterGain);
      }

      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return this.ctx;
    },

    playPianoNote(freq, startOffsetSec, durationSec, peakGain) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime + startOffsetSec;

      // Blend warm triangle body + delicate sine overtone for felt-piano feel
      const bodyOsc = this.ctx.createOscillator();
      const bellOsc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      bodyOsc.type = "triangle";
      bodyOsc.frequency.setValueAtTime(freq, now);

      bellOsc.type = "sine";
      bellOsc.frequency.setValueAtTime(freq * 2, now);

      const bellGain = this.ctx.createGain();
      bellGain.gain.setValueAtTime(0.18, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2100, now);
      filter.frequency.exponentialRampToValueAtTime(620, now + durationSec);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peakGain, now + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      bodyOsc.connect(filter);
      bellOsc.connect(bellGain);
      bellGain.connect(filter);

      filter.connect(env);
      env.connect(this.masterGain);
      env.connect(this.delayNode);

      bodyOsc.start(now);
      bellOsc.start(now);
      bodyOsc.stop(now + durationSec + 0.06);
      bellOsc.stop(now + durationSec + 0.06);
    },

    playPadNote(freq, startOffsetSec, durationSec, peakGain) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime + startOffsetSec;

      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(950, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peakGain, now + 0.25);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + durationSec + 0.08);
    },

    scheduleNextPhrase() {
      if (!this.isPlaying || !this.ctx) return;

      const phrase = PHRASES[this.phraseIndex % PHRASES.length];
      this.phraseIndex += 1;

      const beatSec = BEAT_MS / 1000;

      // Schedule accompanying chords & soft bass
      phrase.chords.forEach((chord) => {
        const start = chord.beat * beatSec;
        const dur = chord.dur * beatSec;
        this.playPadNote(chord.bass, start, dur, 0.14);
        chord.notes.forEach((n, idx) => {
          this.playPadNote(n, start + idx * 0.06, dur, 0.05);
        });
      });

      // Schedule lead piano melody
      phrase.melody.forEach(([freq, beatStart, beatDur]) => {
        this.playPianoNote(freq, beatStart * beatSec, beatDur * beatSec * 1.25, 0.13);
      });

      this.loopTimer = window.setTimeout(
        () => this.scheduleNextPhrase(),
        phrase.beats * BEAT_MS
      );
    },

    async start() {
      if (this.isPlaying) return true;

      if (this.initCustomAudio()) {
        try {
          await this.htmlAudio.play();
          this.isPlaying = true;
          return true;
        } catch (_err) {
          this.htmlAudio = null;
        }
      }

      const ctx = this.ensureContext();
      if (!ctx) return false;

      this.isPlaying = true;
      this.phraseIndex = 0;

      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.5, now + 0.6);

      this.scheduleNextPhrase();
      return true;
    },

    stop() {
      this.isPlaying = false;
      if (this.loopTimer) {
        clearTimeout(this.loopTimer);
        this.loopTimer = null;
      }

      if (this.htmlAudio) {
        this.htmlAudio.pause();
      }

      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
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

  window.RomanticAudio = AudioEngine;
})();
