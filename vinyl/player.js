/* One clock per side: actual media time if available, otherwise a silent preview. */
(() => {
  "use strict";
  class SidePlayer {
    constructor(notify) {
      this.notify = notify;
      this.audio = null;
      this.mode = "silent";
      this.previewDuration = 60;
      this.offset = 0;
      this.startedAt = 0;
      this.active = false;
      this.muted = false;
      this.volume = .20;
      this.lastAudibleVolume = this.volume;
      this.pendingSeek = null;
      this.request = 0;
    }

    get duration() {
      const seconds = this.audio && this.audio.duration;
      return Number.isFinite(seconds) && seconds > 0 ? seconds : this.previewDuration;
    }

    get audible() {
      return this.active && this.mode === "audio" && !this.audio.paused &&
        !this.audio.ended && this.audio.readyState >= 3 && !this.muted && this.volume > 0;
    }

    get position() {
      if (this.audio && this.mode === "audio") return this.pendingSeek ?? this.audio.currentTime;
      const elapsed = this.active ? (performance.now() - this.startedAt) / 1000 : 0;
      return Math.min(this.duration, this.offset + elapsed);
    }

    get ended() {
      if (!this.active) return false;
      return this.mode === "audio" ? this.audio.ended : this.position >= this.duration;
    }

    load(side) {
      this.pause();
      const old = this.audio;
      this.audio = null;
      if (old) { old.removeAttribute("src"); old.load(); }
      this.offset = 0;
      this.pendingSeek = null;
      this.previewDuration = Number(side.dataset.duration) > 0 ? Number(side.dataset.duration) : 60;
      const src = side.dataset.audio?.trim();
      this.mode = src ? "audio" : "silent";
      if (!src) return;
      const audio = new Audio();
      this.audio = audio;
      audio.preload = "metadata";
      audio.muted = this.muted;
      audio.volume = this.volume;
      audio.addEventListener("loadedmetadata", () => {
        if (this.audio !== audio) return;
        if (this.pendingSeek !== null) this.seek(this.pendingSeek);
        this.notify();
      });
      audio.addEventListener("error", () => {
        if (this.audio === audio) this.fallback("unavailable");
      });
      audio.src = src;
    }

    fallback(mode) {
      this.offset = this.position;
      this.startedAt = performance.now();
      this.mode = mode;
      this.pendingSeek = null;
      this.notify();
    }

    seek(seconds) {
      const value = Math.max(0, Math.min(this.duration, Number(seconds) || 0));
      this.offset = value;
      this.startedAt = performance.now();
      if (!this.audio || this.mode !== "audio") return;
      if (this.audio.readyState === 0) { this.pendingSeek = value; return; }
      this.audio.currentTime = value;
      this.pendingSeek = null;
    }

    start() {
      if (this.position >= this.duration - .04) this.seek(0);
      this.active = true;
      this.startedAt = performance.now();
      if (this.mode === "audio") this.startMedia();
    }

    async startMedia() {
      const audio = this.audio;
      const ticket = ++this.request;
      try {
        await audio.play();
      } catch (error) {
        if (ticket !== this.request || this.audio !== audio || !this.active) return;
        this.fallback(error.name === "NotAllowedError" ? "blocked" : "unavailable");
      }
    }

    retry() {
      if (!this.active || !this.audio) return;
      const position = this.position;
      this.mode = "audio";
      this.seek(position);
      this.startMedia();
      this.notify();
    }

    pause() {
      this.offset = this.position;
      this.active = false;
      this.request++;
      if (this.audio) {
        this.audio.pause();
        this.audio.volume = this.volume;
      }
    }

    setVolume(value) {
      this.volume = Math.max(0, Math.min(1, value));
      this.muted = this.volume === 0;
      if (!this.muted) this.lastAudibleVolume = this.volume;
      if (this.audio) {
        this.audio.volume = this.volume;
        this.audio.muted = this.muted;
      }
      this.notify();
    }

    toggleMute() {
      if (this.muted && this.volume === 0) { this.setVolume(this.lastAudibleVolume); return; }
      this.muted = !this.muted;
      if (this.audio) this.audio.muted = this.muted;
      this.notify();
    }
  }
  window.MatBSidePlayer = SidePlayer;
})();
