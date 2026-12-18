/* ============================================================
   app.js — Application orchestration: state machine, charging,
   entry/history management, sound, confetti, and UI wiring.
   ============================================================ */
(function (global) {
  "use strict";

  var State = {
    IDLE: "IDLE",
    MANUAL_POSITIONING: "MANUAL_POSITIONING",
    CHARGING: "CHARGING",
    SPINNING: "SPINNING",
    RESULT: "RESULT"
  };

  var DEFAULT_ENTRIES = [
    { name: "AILENN F. DELOS REYES", color: "#FF6B6B" },
    { name: "RUSS P. DELOS REYES", color: "#4ECDC4" },
    { name: "AIZA F. ROMA", color: "#FFE66D" },
    { name: "ANGELICA B. ACOSTA", color: "#A78BFA" },
    { name: "MA. RONA B. BARNUEVO", color: "#38BDF8" },
    { name: "JESSA IMEE A. OCOL", color: "#F472B6" },
    { name: "JOVANIE P. RECATO", color: "#FF6B6B" },
    { name: "MARY JOYCE B. AYCARDO", color: "#4ECDC4" },
    { name: "KIM RASIEL V. BAS", color: "#FFE66D" },
    { name: "DONNA B. BARUGO", color: "#A78BFA" },
    { name: "HANNA ESTRELLA B. CID", color: "#38BDF8" },
    { name: "SHAIRA G. HONGO", color: "#F472B6" },
    { name: "PAULINE BARCE", color: "#FF6B6B" },
    { name: "JEFFREY L. MAGDAONG", color: "#4ECDC4" },
    { name: "HEIL IVAN MARILAG", color: "#FFE66D" },
    { name: "JENNIFER BOLA", color: "#A78BFA" },
    { name: "GRACE ANN B. FAUSTO", color: "#38BDF8" },
    { name: "DHAN MARL M. OBAL", color: "#F472B6" },
    { name: "KRISTINE M. BRIMON", color: "#FF6B6B" },
    { name: "KASSANDRA KATE ZURBANO", color: "#4ECDC4" },
    { name: "ERNIE B. MANUEL", color: "#FFE66D" },
    { name: "JASMINE F. TOLENTINO", color: "#A78BFA" },
    { name: "SAMANTHA JOYCE B. ARINGO", color: "#38BDF8" },
    { name: "JESTONI U. VARGAS", color: "#F472B6" },
    { name: "JOSEPH MALAYA", color: "#FF6B6B" },
    { name: "NOE REQUIERO", color: "#4ECDC4" },
    { name: "ONIN VINCENT BORLASA", color: "#FFE66D" },
    { name: "MANUEL BALINQUIT", color: "#A78BFA" },
    { name: "JOHN RAMOS", color: "#38BDF8" },
    { name: "RENE APULI", color: "#F472B6" },
    { name: "REGINALDO VICTORIA", color: "#FF6B6B" },
    { name: "AUGUSTO CLUTARIO", color: "#4ECDC4" },
    { name: "ROBERTO ARANCILLO", color: "#FFE66D" },
    { name: "VANESSA JOY VALLADOLID", color: "#A78BFA" },
    { name: "FRANCE DY", color: "#38BDF8" },
    { name: "MIKE GUTIEREZ", color: "#F472B6" },
    { name: "JOY LO", color: "#FF6B6B" },
    { name: "JUCRIS REPUBLICA", color: "#4ECDC4" },
    { name: "REYMARK AVILLANO", color: "#FFE66D" },
    { name: "DIANE DELOS REYES", color: "#A78BFA" },
    { name: "RONEL DURO", color: "#38BDF8" },
    { name: "JONEL ROMA", color: "#F472B6" },
    { name: "JENNIELYN REFORBA", color: "#FF6B6B" },
    { name: "NEIL SAN VICENTE", color: "#4ECDC4" },
    { name: "GUILLERMO LAYNESA", color: "#FFE66D" },
    { name: "GYAN REQUIERO", color: "#A78BFA" }
  ];

  var POWER_LEVELS = [
    { max: 25,  label: "Low Power",    color: "#38BDF8" },
    { max: 50,  label: "Medium Power", color: "#34D399" },
    { max: 75,  label: "High Power",   color: "#FB923C" },
    { max: 100, label: "Maximum Power",color: "#FB7185" }
  ];

  function powerInfo(strength) {
    for (var i = 0; i < POWER_LEVELS.length; i++) {
      if (strength <= POWER_LEVELS[i].max) return POWER_LEVELS[i];
    }
    return POWER_LEVELS[POWER_LEVELS.length - 1];
  }

  function cloneDefaults() {
    return DEFAULT_ENTRIES.map(function (e) { return { name: e.name, color: e.color }; });
  }


  /* ============================================================
    CASINO ROULETTE SOUND ENGINE
    Synthesized metallic clicks and impacts (oscillators only).
    ============================================================ */

  /* Metallic roulette ball / wheel tick */
  function rouletteClick(ctx, out, time, intensity) {
    intensity = Math.max(0.01, intensity);

    // High-pitched metallic resonance
    var metal = ctx.createOscillator();
    var metalGain = ctx.createGain();

    metal.type = "sine";
    metal.frequency.setValueAtTime(
      2200 + Math.random() * 900,
      time
    );

    metalGain.gain.setValueAtTime(0.0001, time);
    metalGain.gain.exponentialRampToValueAtTime(
      intensity * 0.16,
      time + 0.001
    );
    metalGain.gain.exponentialRampToValueAtTime(
      0.0001,
      time + 0.065
    );

    metal.connect(metalGain);
    metalGain.connect(out);

    metal.start(time);
    metal.stop(time + 0.07);

    // Lower mechanical contact sound
    var body = ctx.createOscillator();
    var bodyGain = ctx.createGain();

    body.type = "triangle";
    body.frequency.setValueAtTime(
      650 + Math.random() * 250,
      time
    );

    bodyGain.gain.setValueAtTime(0.0001, time);
    bodyGain.gain.exponentialRampToValueAtTime(
      intensity * 0.10,
      time + 0.002
    );
    bodyGain.gain.exponentialRampToValueAtTime(
      0.0001,
      time + 0.045
    );

    body.connect(bodyGain);
    bodyGain.connect(out);

    body.start(time);
    body.stop(time + 0.05);
  }


  /* Deep metallic roulette stop impact */
  function rouletteStopImpact(ctx, out, time) {
    // Deep mechanical clunk
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(180, time);
    osc.frequency.exponentialRampToValueAtTime(
      42,
      time + 0.22
    );

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(
      0.55,
      time + 0.008
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      time + 0.35
    );

    osc.connect(gain);
    gain.connect(out);

    osc.start(time);
    osc.stop(time + 0.36);

    // Final metallic clack
    rouletteClick(ctx, out, time + 0.015, 1.5);

    // Short metallic resonance
    var ring = ctx.createOscillator();
    var ringGain = ctx.createGain();

    ring.type = "sine";
    ring.frequency.setValueAtTime(1450, time + 0.02);
    ring.frequency.exponentialRampToValueAtTime(
      850,
      time + 0.55
    );

    ringGain.gain.setValueAtTime(0.0001, time);
    ringGain.gain.exponentialRampToValueAtTime(
      0.12,
      time + 0.025
    );
    ringGain.gain.exponentialRampToValueAtTime(
      0.0001,
      time + 0.65
    );

    ring.connect(ringGain);
    ringGain.connect(out);

    ring.start(time + 0.02);
    ring.stop(time + 0.66);
  }


  /* ---- Solitaire-style win sound helpers ---- */

  /* Short noise buffer, used only for the card flick sounds. */
  function makeCardNoise(ctx) {
    var buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  /* One brass-like note: detuned saw waves + lowpass that opens up. */
  function brassNote(ctx, out, time, freq, duration, volume) {
    var filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(500, time);
    filter.frequency.exponentialRampToValueAtTime(3200, time + 0.06);
    filter.frequency.exponentialRampToValueAtTime(1600, time + duration);

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(volume, time + 0.025);
    gain.gain.setValueAtTime(volume * 0.85, time + Math.max(0.03, duration - 0.08));
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.06);

    filter.connect(gain);
    gain.connect(out);

    [-6, 6].forEach(function (detune) {
      var osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.08);
    });

    // Octave-down body
    var body = ctx.createOscillator();
    body.type = "triangle";
    body.frequency.value = freq / 2;
    body.connect(filter);
    body.start(time);
    body.stop(time + duration + 0.08);
  }

  /* One card flick / landing sound. */
  function cardFlick(ctx, out, time, noise, volume) {
    var src = ctx.createBufferSource();
    src.buffer = noise;

    var filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2200 + Math.random() * 2800;
    filter.Q.value = 1.4;

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(volume, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.035);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    src.start(time, Math.random() * 0.8);
    src.stop(time + 0.05);

    // Soft thump as the card lands
    var thump = ctx.createOscillator();
    var thumpGain = ctx.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(180 + Math.random() * 60, time);
    thump.frequency.exponentialRampToValueAtTime(90, time + 0.04);
    thumpGain.gain.setValueAtTime(0.0001, time);
    thumpGain.gain.exponentialRampToValueAtTime(volume * 0.5, time + 0.003);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    thump.connect(thumpGain);
    thumpGain.connect(out);
    thump.start(time);
    thump.stop(time + 0.06);
  }


  /* Launch whoosh: noise sweep that scales with spin power (0-100). */
  function launchWhoosh(ctx, out, time, noise, strength) {
    var p = Math.max(0, Math.min(1, strength / 100));
    var duration = 0.35 + p * 0.40;

    var src = ctx.createBufferSource();
    src.buffer = noise;

    var filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(250, time);
    filter.frequency.exponentialRampToValueAtTime(1800 + p * 1800, time + duration * 0.85);

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.20 + p * 0.35, time + duration * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    src.start(time, Math.random() * 0.2);
    src.stop(time + duration + 0.02);

    // Soft rising tone under the whoosh for body
    var tone = ctx.createOscillator();
    var toneGain = ctx.createGain();
    tone.type = "sine";
    tone.frequency.setValueAtTime(120, time);
    tone.frequency.exponentialRampToValueAtTime(380 + p * 300, time + duration);
    toneGain.gain.setValueAtTime(0.0001, time);
    toneGain.gain.exponentialRampToValueAtTime(0.03 + p * 0.05, time + duration * 0.4);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    tone.connect(toneGain);
    toneGain.connect(out);
    tone.start(time);
    tone.stop(time + duration + 0.02);
  }

  /* Pointer flapper snapping past a peg: a short, woody "tok". */
  function flapperHit(ctx, out, time, intensity) {
    intensity = Math.max(0.05, intensity);

    var tok = ctx.createOscillator();
    var tokGain = ctx.createGain();
    tok.type = "triangle";
    tok.frequency.setValueAtTime(340 + Math.random() * 40, time);
    tok.frequency.exponentialRampToValueAtTime(140, time + 0.05);
    tokGain.gain.setValueAtTime(0.0001, time);
    tokGain.gain.exponentialRampToValueAtTime(intensity * 0.22, time + 0.003);
    tokGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.07);
    tok.connect(tokGain);
    tokGain.connect(out);
    tok.start(time);
    tok.stop(time + 0.08);

    // Tiny snap on top
    var snap = ctx.createOscillator();
    var snapGain = ctx.createGain();
    snap.type = "square";
    snap.frequency.setValueAtTime(900 + Math.random() * 150, time);
    snapGain.gain.setValueAtTime(0.0001, time);
    snapGain.gain.exponentialRampToValueAtTime(intensity * 0.05, time + 0.001);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.012);
    snap.connect(snapGain);
    snapGain.connect(out);
    snap.start(time);
    snap.stop(time + 0.02);
  }


  function shuffle(array) {
    var a = array.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  class App {
    constructor() {
      this.el = this._collectElements();
      this.state = State.IDLE;

      // --- persisted data ---
      this.entries = this._loadEntries();
      this.history = Storage.get("history", []);
      if (!Array.isArray(this.history)) this.history = [];
      this.settings = Storage.get("settings", { sound: true, chargeSeconds: 3, controlsVisible: false, entriesVisible: false, tapToSpin: true });
      if (!this.settings || typeof this.settings !== "object") {
        this.settings = { sound: true, chargeSeconds: 3, controlsVisible: false, entriesVisible: false, tapToSpin: true };
      }
      if (typeof this.settings.sound !== "boolean") this.settings.sound = true;
      if (typeof this.settings.chargeSeconds !== "number") this.settings.chargeSeconds = 3;
      if (typeof this.settings.controlsVisible !== "boolean") this.settings.controlsVisible = false;
      if (typeof this.settings.entriesVisible !== "boolean") this.settings.entriesVisible = false;
      // Apply the new hidden-entries default once without overriding later user choices.
      if (!this.settings.entriesHiddenDefaultApplied) {
        this.settings.entriesVisible = false;
        this.settings.entriesHiddenDefaultApplied = true;
      }
      if (typeof this.settings.tapToSpin !== "boolean") {
        this.settings.tapToSpin = true;
      }
      // Apply the new tap-to-spin default once without overriding later user choices.
      if (!this.settings.tapToSpinDefaultApplied) {
        this.settings.tapToSpin = true;
        this.settings.tapToSpinDefaultApplied = true;
      }
      delete this.settings.fixedStrength;
      delete this.settings.fixedStrengthValue;

      // --- core objects ---
      this.wheel = new Wheel(this.el.wheelCanvas, this.el.wheelStage, this.entries);
      this.animator = new Animator();
      this.charge = { rafId: null, cycleStart: 0, strength: 0, maxTimer: null };
      this.audioCtx = null;
      this.spinSound = null;
      this.toastTimer = null;

      this.controls = new Controls(this, {
        wheelStage: this.el.wheelStage,
        dragHint: this.el.dragHint,
        holdBtn: this.el.holdBtn,
        rotationSlider: this.el.rotationSlider,
        nudgeDown15: this.el.nudgeDown15,
        nudgeDown1: this.el.nudgeDown1,
        nudgeUp1: this.el.nudgeUp1,
        nudgeUp15: this.el.nudgeUp15,
        resetPositionBtn: this.el.resetPositionBtn
      });

      this._bindUI();
      this.renderEntries();
      this.renderHistory();
      this.syncSettingsUI();
      this.applyControlsVisibility(this.settings.controlsVisible);
      this.applyEntriesVisibility(this.settings.entriesVisible);
      this.syncRotationUI();
      this.updateStrengthUI(0);
    }

    _collectElements() {
      var ids = [
        "wheelStage", "wheelCanvas", "dragHint", "entryCountBadge", "entryCountMini",
        "strengthCard", "strengthPercent", "powerMeterFill",
        "holdBtn", "holdBtnText", "rotationSlider", "angleValue",
        "nudgeDown15", "nudgeDown1", "nudgeUp1", "nudgeUp15", "resetPositionBtn",
        "entriesInput", "colorRow",
        "shuffleEntriesBtn", "randomizeColorsBtn", "resetEntriesBtn", "clearEntriesBtn",
        "soundToggle", "soundLabel", "chargeSpeedSlider", "chargeSpeedValue",
        "tapToSpinToggle",
        "resetWheelBtn", "fullscreenBtn", "fullscreenBtn2",
        "controlsToggleBtn", "controlsToggleLabel", "sideColumn",
        "entriesToggleBtn", "entriesToggleLabel", "entriesPanel", "wheelRow",
        "historyList", "historyCount", "clearHistoryBtn", "exportHistoryBtn",
        "winnerModal", "modalBackdrop", "modalCloseX", "winnerName",
        "spinAgainBtn", "removeWinnerBtn", "confettiCanvas", "toast"
      ];
      var el = {};
      ids.forEach(function (id) { el[id] = document.getElementById(id); });
      return el;
    }

    /* ================= STATE MACHINE ================= */
    setState(next) {
      var allowed = {
        IDLE:               [State.MANUAL_POSITIONING, State.CHARGING],
        MANUAL_POSITIONING: [State.IDLE],
        CHARGING:           [State.SPINNING, State.IDLE],
        SPINNING:           [State.RESULT, State.IDLE],
        RESULT:             [State.IDLE, State.CHARGING]
      };
      if (next !== this.state && (allowed[this.state] || []).indexOf(next) === -1) {
        if (global.console && console.warn) {
          console.warn("Blocked invalid state transition: " + this.state + " -> " + next);
        }
        return false;
      }
      this.state = next;
      document.body.dataset.state = next;
      this.setBusy(next === State.SPINNING || next === State.CHARGING);
      return true;
    }

    setBusy(busy) {
      document.body.classList.toggle("is-busy", busy);
      // Keep the button visually normal; state checks still block charging while busy.
      this.el.holdBtn.setAttribute("aria-disabled", busy ? "true" : "false");
      this.el.entriesInput.disabled = busy;
      var swatches = this.el.colorRow.querySelectorAll(".color-swatch");
      for (var i = 0; i < swatches.length; i++) swatches[i].disabled = busy;
    }

    canManual() {
      return this.state === State.IDLE || this.state === State.MANUAL_POSITIONING;
    }

    canCharge() {
      return this.state === State.IDLE;
    }

    beginManual() {
      if (this.canManual() && this.state === State.IDLE) this.setState(State.MANUAL_POSITIONING);
    }

    endManual() {
      if (this.state === State.MANUAL_POSITIONING) this.setState(State.IDLE);
    }

    /* ================= MANUAL ROTATION ================= */
    setRotation(deg) {
      this.wheel.setRotation(deg);
      this.syncRotationUI();
      this.el.dragHint.classList.add("hidden");
    }

    nudge(delta) {
      this.setRotation(this.wheel.rotation + delta);
      this.playPress();
    }

    resetPosition() {
      this.setRotation(0);
      this.toast("Wheel position reset");
    }

    syncRotationUI() {
      var normalized = Wheel.normalize(this.wheel.rotation);
      var rounded = Math.round(normalized);
      this.el.angleValue.textContent = rounded + "°";
      this.el.rotationSlider.value = rounded;
    }

    /* ================= HOLD-TO-CHARGE ================= */
    beginCharge() {
      if (!this.canCharge()) return;
      if (!this.setState(State.CHARGING)) return;

      this.playPress();
      clearTimeout(this.charge.maxTimer);
      this.charge.cycleStart = performance.now();
      this.charge.strength = this.settings.tapToSpin ? this.randomTapStrength() : 0;
      this.el.holdBtn.classList.add("charging");
      this.el.holdBtn.classList.remove("maxed");
      this.el.strengthCard.classList.remove("maxed");
      this.updateStrengthUI(this.charge.strength);

      var self = this;

      function tick(now) {
        if (self.state !== State.CHARGING) return;

        var duration = self.settings.chargeSeconds * 1000;
        self.charge.strength = Math.min(100, ((now - self.charge.cycleStart) / duration) * 100);
        self.updateStrengthUI(self.charge.strength);

        if (self.charge.strength >= 100) {
          // Flash the 100% effect, but restart at 0% immediately — no hold/delay.
          self.el.strengthCard.classList.add("maxed");
          self.el.holdBtn.classList.add("maxed");
          self.playMax();
          clearTimeout(self.charge.maxTimer);
          self.charge.maxTimer = setTimeout(function () {
            self.el.strengthCard.classList.remove("maxed");
            self.el.holdBtn.classList.remove("maxed");
          }, 280);

          self.charge.cycleStart = now;
          self.charge.strength = 0;
          self.updateStrengthUI(0);
        }
        self.charge.rafId = requestAnimationFrame(tick);
      }
      if (!this.settings.tapToSpin) this.charge.rafId = requestAnimationFrame(tick);
    }

    randomTapStrength() {
      return 60 + Math.floor(Math.random() * 41); // 60-100
    }

    endCharge() {
      if (this.state !== State.CHARGING) return;
      if (this.charge.rafId !== null) cancelAnimationFrame(this.charge.rafId);
      this.charge.rafId = null;
      clearTimeout(this.charge.maxTimer);

      var strength = Math.max(1, Math.round(this.charge.strength));
      this.el.holdBtn.classList.remove("charging", "maxed");
      this.el.strengthCard.classList.remove("maxed");
      this.updateStrengthUI(strength); // freeze the released value during the spin
      // The button itself returns to its resting look as soon as it is released.
      this.el.holdBtn.style.setProperty("--glow", "0");
      this.startSpin(strength);
    }

    updateStrengthUI(strength) {
      var value = Math.round(strength);
      var info = powerInfo(strength);
      this.el.strengthPercent.textContent = value + "%";
      this.el.powerMeterFill.style.height = value + "%";
      this.el.strengthCard.style.setProperty("--power-color", info.color);
      this.el.holdBtn.style.setProperty("--glow", (strength / 100).toFixed(3));
    }

    /* ================= SPINNING ================= */
    startSpin(strength) {
      if (!this.setState(State.SPINNING)) return;

      if (this.entries.length < 2) {
        this.toast("Add at least two entries to spin");
        this.setState(State.IDLE);
        this.updateStrengthUI(0);
        return;
      }

      var sector = 360 / this.entries.length;
      var plan = Spin.calculate(strength, sector);
      var startRotation = this.wheel.rotation;
      var targetRotation = startRotation + plan.degrees;
      var self = this;

      this.startSpinSound(strength);

      this.animator.spin({
        from: startRotation,
        to: targetRotation,
        duration: plan.duration,
        onUpdate: function (degrees, t) {
          self.wheel.setRotation(degrees);
          self.syncRotationUI();
          self.updateSpinSound(t, degrees);
        },
        onComplete: function () {
          self.wheel.setRotation(Wheel.normalize(targetRotation));
          self.syncRotationUI();
          self.stopSpinSound();
          self.finishSpin(strength, plan, targetRotation);
        }
      });
    }

    finishSpin(strength, plan, finalRotation) {
      // Winner is ALWAYS derived from the wheel's actual final angle.
      var index = this.wheel.winnerIndex();
      var entry = this.entries[index];
      var record = {
        winner: entry.name,
        color: entry.color,
        time: new Date().toISOString(),
        strength: strength,
        rotations: Math.round(plan.rotations * 100) / 100
      };

      this.history.unshift(record);
      Storage.set("history", this.history);
      this.renderHistory();

      this.setState(State.RESULT);
      this.showWinner(entry, index);
      this.playWin();
      this.launchConfetti();

      // No buffer: the meter is back at 0% the instant the spin finishes.
      this.updateStrengthUI(0);
    }

    /* ================= WINNER MODAL ================= */
    showWinner(entry, index) {
      this.winnerEntryIndex = index;
      this.el.removeWinnerBtn.textContent = 'Remove “' + entry.name + '” from wheel';
      this.el.winnerName.textContent = entry.name;
      this.el.winnerModal.classList.add("open");
    }

    closeModal() {
      this.el.winnerModal.classList.remove("open");
      if (this.state === State.RESULT) this.setState(State.IDLE);
    }

    /* Remove the winning entry from the wheel while keeping the spin in history. */
    removeWinner() {
      var index = this.winnerEntryIndex;
      if (typeof index !== "number" || index < 0 || index >= this.entries.length) return;
      var removed = this.entries.splice(index, 1)[0];
      this.winnerEntryIndex = null;
      this.saveEntries();
      this.renderEntries();
      this.wheel.setEntries(this.entries);
      this.closeModal();
      this.toast('Removed "' + removed.name + '" from the wheel');
    }

    /* ================= ENTRY MANAGEMENT ================= */
    _loadEntries() {
      var stored = Storage.get("entries", null);
      if (!Array.isArray(stored)) return cloneDefaults();
      // An intentionally empty wheel must stay empty after a refresh.
      return stored.filter(function (e) {
        return e && typeof e.name === "string" && typeof e.color === "string";
      });
    }

    saveEntries() {
      Storage.set("entries", this.entries);
    }

    /* The textarea is the single source for entry names: one entry per line. */
    renderEntries() {
      this.el.entriesInput.value = this.entries.map(function (e) { return e.name; }).join("\n");
      this.renderColorRow();
      this.updateEntryCounts();
    }

    updateEntryCounts() {
      var count = this.entries.length;
      this.el.entryCountBadge.textContent = count + (count === 1 ? " entry" : " entries");
      this.el.entryCountMini.textContent = count + (count === 1 ? " item" : " items");
    }

    renderColorRow() {
      var row = this.el.colorRow;
      row.innerHTML = "";
      var self = this;
      if (!this.entries.length) {
        row.innerHTML = '<span class="color-hint">Colors appear here once you add entries</span>';
        return;
      }
      this.entries.forEach(function (entry, index) {
        var swatch = document.createElement("button");
        swatch.type = "button";
        swatch.className = "color-swatch";
        swatch.style.background = entry.color;
        swatch.title = entry.name + " — click to change color";
        swatch.setAttribute("aria-label", "Change color for " + entry.name);
        swatch.addEventListener("click", function () { self.cycleColor(index); });
        row.appendChild(swatch);
      });
    }

    applyEntriesFromText() {
      var lines = this.el.entriesInput.value
        .split(/\r?\n/)
        .map(function (line) { return line.trim(); })
        .filter(function (line) { return line.length > 0; });

      if (lines.length > 100) {
        lines = lines.slice(0, 100);
        this.el.entriesInput.value = lines.join("\n");
        this.toast("Maximum of 100 entries");
      }

      // Keep colors stable for entries whose names are unchanged.
      var old = this.entries;
      var colorByName = {};
      var used = {};
      old.forEach(function (e) {
        if (!(e.name in colorByName)) colorByName[e.name] = e.color;
      });

      this.entries = lines.map(function (name, i) {
        var color = colorByName[name] || (old[i] && old[i].color);
        if (!color || used[color.toLowerCase()]) {
          color = Wheel.PALETTE.filter(function (c) { return !used[c.toLowerCase()]; })[0]
            || Wheel.PALETTE[i % Wheel.PALETTE.length];
        }
        used[color.toLowerCase()] = true;
        return { name: name, color: color };
      });

      this.saveEntries();
      this.wheel.setEntries(this.entries);
      this.renderColorRow();
      this.updateEntryCounts();
    }

    clearEntries() {
      if (!global.confirm("Remove all entries from the wheel?")) return;
      this.entries = [];
      this.saveEntries();
      this.renderEntries();
      this.wheel.setEntries(this.entries);
      this.toast("All entries cleared");
    }

    cycleColor(index) {
      if (index < 0 || index >= this.entries.length) return;
      var colors = Wheel.PALETTE;
      var current = colors.indexOf(this.entries[index].color.toUpperCase());
      if (current === -1) current = 0;
      this.entries[index].color = colors[(current + 1) % colors.length];
      this.saveEntries();
      this.renderColorRow();
      this.wheel.setEntries(this.entries);
    }

    /* Randomize the order of the list; each entry keeps its own color. */
    shuffleEntries() {
      if (this.entries.length < 2) { this.toast("Add at least two entries to shuffle"); return; }
      this.entries = shuffle(this.entries);
      this.saveEntries();
      this.renderEntries();
      this.wheel.setEntries(this.entries);
      this.toast("Entries shuffled");
    }

    randomizeColors() {
      var shuffled = shuffle(Wheel.PALETTE);
      this.entries.forEach(function (entry, i) {
        entry.color = shuffled[i % shuffled.length];
      });
      this.saveEntries();
      this.renderEntries();
      this.wheel.setEntries(this.entries);
      this.toast("Colors randomized");
    }

    resetEntries() {
      this.entries = cloneDefaults();
      this.saveEntries();
      this.renderEntries();
      this.wheel.setEntries(this.entries);
      this.toast("Default entries restored");
    }

    resetWheel() {
      this.entries = cloneDefaults();
      this.saveEntries();
      this.renderEntries();
      this.wheel.setEntries(this.entries);
      this.resetPosition();
      this.toast("Wheel reset to defaults");
    }

    /* ================= HISTORY ================= */
    renderHistory() {
      var list = this.el.historyList;
      this.el.historyCount.textContent = this.history.length + (this.history.length === 1 ? " spin" : " spins");
      if (!this.history.length) {
        list.innerHTML = '<div class="empty-state">No spins yet — hold the button to make your first spin!</div>';
        return;
      }

      list.innerHTML = "";
      var self = this;
      this.history.slice(0, 50).forEach(function (record) {
        var row = document.createElement("div");
        row.className = "history-row";

        var dot = document.createElement("span");
        dot.className = "history-color";
        dot.style.background = record.color || "#7c6cff";

        var main = document.createElement("div");
        main.className = "history-main";
        var winner = document.createElement("div");
        winner.className = "history-winner";
        winner.textContent = record.winner;
        var meta = document.createElement("div");
        meta.className = "history-meta";
        var date = new Date(record.time);
        meta.textContent = isNaN(date.getTime()) ? "" : date.toLocaleString();
        main.appendChild(winner);
        main.appendChild(meta);

        row.appendChild(dot);
        row.appendChild(main);
        list.appendChild(row);
      });
    }

    clearHistory() {
      this.history = [];
      Storage.set("history", this.history);
      this.renderHistory();
      this.toast("History cleared");
    }

    exportHistory() {
      if (!this.history.length) {
        this.toast("No history to export");
        return;
      }

      var rows = [["Winner", "Time"]];
      this.history.forEach(function (record) {
        var date = new Date(record.time);
        rows.push([
          record.winner,
          isNaN(date.getTime()) ? "" : date.toLocaleString()
        ]);
      });

      var csv = rows.map(function (row) {
        return row.map(function (cell) {
          var text = String(cell == null ? "" : cell);
          return '"' + text.replace(/"/g, '""') + '"';
        }).join(",");
      }).join("\r\n");

      var blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      var now = new Date();
      var pad = function (n) { return String(n).padStart(2, "0"); };
      link.href = url;
      link.download = "spin-history-" + now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) + ".csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      this.toast("History exported");
    }

    /* ================= SETTINGS / SOUND / FULLSCREEN ================= */
    syncSettingsUI() {
      this.el.soundToggle.checked = this.settings.sound;
      this.el.soundLabel.textContent = this.settings.sound ? "Sound On" : "Sound Off";
      this.el.chargeSpeedSlider.value = this.settings.chargeSeconds;
      this.el.chargeSpeedValue.textContent = Number(this.settings.chargeSeconds).toFixed(1) + "s";
      this.el.tapToSpinToggle.checked = this.settings.tapToSpin;
      this.syncTapToSpinUI();
    }

    syncTapToSpinUI() {
      var tap = this.settings.tapToSpin;
      this.el.strengthCard.hidden = tap;
      this.el.holdBtnText.textContent = tap ? "TAP TO SPIN" : "HOLD TO SPIN";
    }

    applyControlsVisibility(visible) {
      this.settings.controlsVisible = !!visible;
      this.el.sideColumn.hidden = !visible;
      this.el.controlsToggleBtn.setAttribute("aria-expanded", visible ? "true" : "false");
      this.el.controlsToggleLabel.textContent = visible ? "Hide Controls" : "Show Controls";
      this.el.controlsToggleBtn.title = visible ? "Hide manual position and settings" : "Show manual position and settings";
      this.el.controlsToggleBtn.setAttribute("aria-label", this.el.controlsToggleBtn.title);
      this.saveSettings();
    }

    applyEntriesVisibility(visible) {
      this.settings.entriesVisible = !!visible;
      this.el.entriesPanel.hidden = !visible;
      this.el.wheelRow.classList.toggle("entries-hidden", !visible);
      this.el.entriesToggleBtn.setAttribute("aria-expanded", visible ? "true" : "false");
      this.el.entriesToggleLabel.textContent = visible ? "Hide Entries" : "Show Entries";
      var title = visible ? "Hide wheel entries" : "Show wheel entries";
      this.el.entriesToggleBtn.title = title;
      this.el.entriesToggleBtn.setAttribute("aria-label", title);
      this.saveSettings();
    }

    saveSettings() {
      Storage.set("settings", this.settings);
    }


    /* ============================================================
      PREMIUM CASINO ROULETTE SOUND EFFECTS
      ============================================================ */

    ensureAudio() {
      if (this.audioCtx) {
        if (this.audioCtx.state === "suspended") {
          this.audioCtx.resume();
        }
        return this.audioCtx;
      }

      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;

      try {
        this.audioCtx = new AudioCtx();
      } catch (e) {
        return null;
      }

      return this.audioCtx;
    }


    /* ================= BUTTON PRESS ================= */

    playPress() {
      if (!this.settings.sound) return;

      var ctx = this.ensureAudio();
      if (!ctx) return;

      try {
        var now = ctx.currentTime;

        rouletteClick(
          ctx,
          ctx.destination,
          now,
          0.65
        );

      } catch (e) {}
    }


    /* ================= MAXIMUM CHARGE ================= */

    playMax() {
      if (!this.settings.sound) return;

      var ctx = this.ensureAudio();
      if (!ctx) return;

      try {
        var now = ctx.currentTime;

        // Rising casino-style power-up
        var notes = [659.25, 783.99, 987.77, 1174.66, 1567.98];

        notes.forEach(function (freq, i) {
          var t = now + i * 0.065;

          var osc = ctx.createOscillator();
          var gain = ctx.createGain();

          osc.type = "sine";
          osc.frequency.setValueAtTime(freq * 0.75, t);
          osc.frequency.exponentialRampToValueAtTime(
            freq,
            t + 0.10
          );

          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.exponentialRampToValueAtTime(
            0.09,
            t + 0.015
          );
          gain.gain.exponentialRampToValueAtTime(
            0.0001,
            t + 0.30
          );

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(t);
          osc.stop(t + 0.32);
        });

        // Power confirmation impact
        rouletteStopImpact(
          ctx,
          ctx.destination,
          now + 0.25
        );

      } catch (e) {}
    }


    /* ================= ROULETTE SPIN START ================= */

    startSpinSound(strength) {
      if (!this.settings.sound) return;

      var ctx = this.ensureAudio();
      if (!ctx) return;

      try {
        var master = ctx.createGain();
        master.gain.value = 0.0001;
        master.connect(ctx.destination);

        master.gain.setTargetAtTime(
          0.65,
          ctx.currentTime,
          0.035
        );

        var noise = this.cardNoise || (this.cardNoise = makeCardNoise(ctx));

        // A) Launch whoosh, scaled to the spin power
        launchWhoosh(ctx, master, ctx.currentTime + 0.01, noise, strength || 50);

        // D) Low suspense swell (silent until the wheel is nearly stopped)
        var swell = ctx.createOscillator();
        var swellGain = ctx.createGain();
        swell.type = "triangle";
        swell.frequency.value = 55;
        swellGain.gain.value = 0.0001;
        swell.connect(swellGain);
        swellGain.connect(master);
        swell.start();

        var sector = 360 / Math.max(1, this.entries.length);

        this.spinSound = {
          ctx: ctx,
          master: master,

          swell: swell,
          swellGain: swellGain,

          // B) Flapper tracking
          sector: sector,
          lastSector: Math.floor(this.wheel.rotation / sector),
          lastFlap: 0,

          nextTick: ctx.currentTime + 0.02,
          tickCount: 0
        };

        this.updateSpinSound(0);

      } catch (e) {
        this.spinSound = null;
      }
    }


    /* ================= DYNAMIC ROULETTE TICKS ================= */

    updateSpinSound(t, degrees) {
      if (!this.spinSound) return;

      try {
        var s = this.spinSound;
        var ctx = s.ctx;
        var now = ctx.currentTime;

        t = Math.max(0, Math.min(1, t));

        /*
          Roulette timing:
          Fast clicks at the beginning.
          Gradually slower clicks near the end.
        */

        var slowdown = Math.pow(t, 2.2);

        var interval = 0.055 + (slowdown * 0.48);

        // D) Suspense builds over the last 20% of the spin
        var suspense = t > 0.8 ? (t - 0.8) / 0.2 : 0;

        // Keep the clicks strong but gradually quieter,
        // then louder again during the final suspense stretch
        var intensity = 1.0 - (t * 0.40) + (suspense * 0.7);

        // D) Low swell grows and rises in pitch toward the stop
        if (s.swell) {
          s.swell.frequency.setTargetAtTime(55 + suspense * 70, now, 0.05);
          s.swellGain.gain.setTargetAtTime(
            0.0001 + 0.09 * Math.pow(suspense, 1.4),
            now,
            0.05
          );
        }

        // B) Flapper hit each time a sector line passes the pointer
        if (typeof degrees === "number" && s.sector) {
          var sectorIndex = Math.floor(degrees / s.sector);
          if (sectorIndex !== s.lastSector) {
            s.lastSector = sectorIndex;
            if (now - s.lastFlap >= 0.03) {
              flapperHit(ctx, s.master, now + 0.005, 0.6 + (t * 0.5));
              s.lastFlap = now;
            }
          }
        }

        // Prevent scheduling behind the audio clock
        if (s.nextTick < now) {
          s.nextTick = now + 0.01;
        }

        // Schedule clicks slightly ahead of playback
        while (s.nextTick < now + 0.12) {

          // Slight variation makes the clicks feel less synthetic
          var variation = 0.88 + Math.random() * 0.24;

          rouletteClick(
            ctx,
            s.master,
            s.nextTick,
            intensity * variation
          );

          s.tickCount++;

          // Progressively slower roulette clicks
          s.nextTick += interval;
        }

      } catch (e) {}
    }


    /* ================= ROULETTE FINAL STOP ================= */

    stopSpinSound() {
      if (!this.spinSound) return;

      var s = this.spinSound;
      var ctx = s.ctx;

      try {
        var now = ctx.currentTime;

        // Final mechanical roulette impact
        rouletteStopImpact(
          ctx,
          ctx.destination,
          now + 0.015
        );

        // Fade continuous spinning audio
        s.master.gain.cancelScheduledValues(now);

        s.master.gain.setValueAtTime(
          Math.max(s.master.gain.value, 0.0001),
          now
        );

        s.master.gain.linearRampToValueAtTime(
          0,
          now + 0.22
        );

        // Clean up continuous audio sources
        setTimeout(function () {
          try {
            if (s.swell) {
              s.swell.stop();
              s.swell.disconnect();
              s.swellGain.disconnect();
            }

            s.master.disconnect();

          } catch (e) {}
        }, 500);

      } catch (e) {}

      this.spinSound = null;
    }


    /* ================= WINNER CELEBRATION ================= */
    /* Solitaire-style victory: brass fanfare + cascading cards. */

    playWin() {
      if (!this.settings.sound) return;

      var ctx = this.ensureAudio();
      if (!ctx) return;

      try {
        var now = ctx.currentTime + 0.1;

        var master = ctx.createGain();
        master.gain.value = 0.9;
        master.connect(ctx.destination);

        // --- Brass fanfare: "ta-ta-ta TAAA ... ta-ta TAAAAA" ---
        var melody = [
          [0.00, 392.00, 0.11],
          [0.14, 392.00, 0.11],
          [0.28, 392.00, 0.11],
          [0.42, 523.25, 0.42],
          [0.90, 440.00, 0.11],
          [1.04, 523.25, 0.11],
          [1.18, 659.25, 0.55]
        ];

        melody.forEach(function (n) {
          brassNote(ctx, master, now + n[0], n[1], n[2], 0.11);
        });

        // Final held major chord
        var chordTime = now + 1.85;
        [261.63, 329.63, 392.00, 523.25, 659.25].forEach(function (f) {
          brassNote(ctx, master, chordTime, f, 1.3, 0.075);
        });

        // --- Cascading cards: flicks that thin out over time ---
        var noise = this.cardNoise || (this.cardNoise = makeCardNoise(ctx));
        var cascadeStart = now + 0.15;
        var cascadeLength = 3.0;
        var t = 0;

        while (t < cascadeLength) {
          var progress = t / cascadeLength;
          var vol = 0.16 * (1 - progress * 0.7);
          cardFlick(ctx, master, cascadeStart + t, noise, vol);

          // Fast at first, gradually spacing out
          t += 0.045 + progress * 0.09 + Math.random() * 0.025;
        }

      } catch (e) {}
    }

    toggleFullscreen() {
      try {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          if (document.exitFullscreen) document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } else {
          var root = document.documentElement;
          if (root.requestFullscreen) root.requestFullscreen();
          else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
        }
      } catch (e) {
        this.toast("Fullscreen is not available here");
      }
    }

    /* ================= CONFETTI ================= */
    launchConfetti() {
      var canvas = this.el.confettiCanvas;
      var ctx = canvas.getContext("2d");
      var w = canvas.width = global.innerWidth;
      var h = canvas.height = global.innerHeight;
      var colors = Wheel.PALETTE.concat(["#ffffff", "#a5b4fc", "#67e8f9"]);
      var particles = [];
      for (var i = 0; i < 130; i++) {
        particles.push({
          x: w * 0.5 + (Math.random() - 0.5) * w * 0.35,
          y: h * 0.42 + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 13,
          vy: -Math.random() * 13 - 4,
          size: 5 + Math.random() * 8,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }

      var start = performance.now();
      var self = this;
      function frame(now) {
        var elapsed = now - start;
        ctx.clearRect(0, 0, w, h);
        var alive = false;
        for (var i = 0; i < particles.length; i++) {
          var p = particles[i];
          p.vy += 0.28;
          p.vx *= 0.992;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vr;
          if (p.y < h + 30 && elapsed < 3600) {
            alive = true;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.globalAlpha = Math.max(0, 1 - elapsed / 4200);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
            ctx.restore();
          }
        }
        if (alive) self.confettiRaf = requestAnimationFrame(frame);
        else ctx.clearRect(0, 0, w, h);
      }
      if (this.confettiRaf) cancelAnimationFrame(this.confettiRaf);
      this.confettiRaf = requestAnimationFrame(frame);
    }

    /* ================= TOAST ================= */
    toast(message) {
      var el = this.el.toast;
      el.textContent = message;
      el.classList.add("show");
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2200);
    }

    /* ================= UI WIRING ================= */
    _bindUI() {
      var self = this;
      var el = this.el;

      el.entriesInput.addEventListener("input", function () { self.applyEntriesFromText(); });

      el.shuffleEntriesBtn.addEventListener("click", function () { self.shuffleEntries(); });
      el.randomizeColorsBtn.addEventListener("click", function () { self.randomizeColors(); });
      el.resetEntriesBtn.addEventListener("click", function () { self.resetEntries(); });
      el.clearEntriesBtn.addEventListener("click", function () { self.clearEntries(); });
      el.clearHistoryBtn.addEventListener("click", function () { self.clearHistory(); });
      el.exportHistoryBtn.addEventListener("click", function () { self.exportHistory(); });
      el.resetWheelBtn.addEventListener("click", function () { self.resetWheel(); });
      el.entriesToggleBtn.addEventListener("click", function () {
        self.applyEntriesVisibility(!self.settings.entriesVisible);
      });
      el.controlsToggleBtn.addEventListener("click", function () {
        self.applyControlsVisibility(!self.settings.controlsVisible);
      });
      el.fullscreenBtn.addEventListener("click", function () { self.toggleFullscreen(); });
      el.fullscreenBtn2.addEventListener("click", function () { self.toggleFullscreen(); });

      el.soundToggle.addEventListener("change", function () {
        self.settings.sound = el.soundToggle.checked;
        self.el.soundLabel.textContent = self.settings.sound ? "Sound On" : "Sound Off";
        self.saveSettings();
        if (self.settings.sound) self.playPress();
      });

      el.chargeSpeedSlider.addEventListener("input", function () {
        self.settings.chargeSeconds = parseFloat(el.chargeSpeedSlider.value);
        el.chargeSpeedValue.textContent = self.settings.chargeSeconds.toFixed(1) + "s";
        self.saveSettings();
      });

      el.tapToSpinToggle.addEventListener("change", function () {
        self.settings.tapToSpin = el.tapToSpinToggle.checked;
        self.syncTapToSpinUI();
        self.saveSettings();
        if (self.state === State.CHARGING && self.settings.tapToSpin) {
          if (self.charge.rafId !== null) cancelAnimationFrame(self.charge.rafId);
          self.charge.rafId = null;
          self.charge.strength = self.randomTapStrength();
          self.updateStrengthUI(self.charge.strength);
        }
        self.playPress();
      });

      el.removeWinnerBtn.addEventListener("click", function () { self.removeWinner(); });
      el.modalCloseX.addEventListener("click", function () { self.closeModal(); });
      el.modalBackdrop.addEventListener("click", function () { self.closeModal(); });
      el.spinAgainBtn.addEventListener("click", function () {
        self.closeModal();
        setTimeout(function () {
          el.holdBtn.focus();
          el.holdBtn.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 80);
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && el.winnerModal.classList.contains("open")) self.closeModal();
      });
    }
  }

  function boot() {
    global.app = new App();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);