import { SoundFX } from '../core/soundFX.js';

export function createVisualNovelState() {
  return {
    storyData: null,
    isOpen: false,
    activeSceneLines: [],
    lineIndex: 0,
    displayedText: '',
    isTyping: false,
    typingTimer: null,
    onCompleteCallback: null,

    cast: {
      nina: { emocion: 'neutral', active: false },
      villano: { emocion: 'neutral', active: false },
      medico: { emocion: 'neutral', active: false }
    },

    async loadStory() {
      try {
        const res = await fetch('./data/historia.json');
        if (!res.ok) throw new Error('No se pudo cargar historia.json');
        this.storyData = await res.json();
      } catch (e) {
        console.error('[VisualNovel Error]:', e);
      }
    },

    playScene(sceneKey, onComplete = null) {
      if (!this.storyData || !this.storyData.escenas[sceneKey]) {
        if (onComplete) onComplete();
        return;
      }
      this.playDynamicLines(this.storyData.escenas[sceneKey], onComplete);
    },

    playDynamicLines(lines, onComplete = null) {
      if (!lines || !lines.length) {
        if (onComplete) onComplete();
        return;
      }

      this.cast.nina = { emocion: 'neutral', active: false };
      this.cast.villano = { emocion: 'neutral', active: false };
      this.cast.medico = { emocion: 'neutral', active: false };

      this.activeSceneLines = lines;
      this.lineIndex = 0;
      this.onCompleteCallback = onComplete;
      this.isOpen = true;
      this._renderCurrentLine();
    },

    _renderCurrentLine() {
      const line = this.activeSceneLines[this.lineIndex];
      if (!line) {
        this.skipScene();
        return;
      }

      Object.keys(this.cast).forEach((charKey) => {
        this.cast[charKey].active = charKey === line.habla;
      });

      if (this.cast[line.habla] && line.emocion) {
        this.cast[line.habla].emocion = line.emocion;
      }

      clearInterval(this.typingTimer);
      this.displayedText = '';
      this.isTyping = true;
      let charIdx = 0;
      const fullText = line.texto;

      this.typingTimer = setInterval(() => {
        if (charIdx < fullText.length) {
          this.displayedText += fullText[charIdx];
          if (charIdx % 3 === 0) SoundFX.click();
          charIdx++;
        } else {
          this.finishTyping();
        }
      }, 24);
    },

    finishTyping() {
      clearInterval(this.typingTimer);
      const line = this.activeSceneLines[this.lineIndex];
      if (line) this.displayedText = line.texto;
      this.isTyping = false;
    },

    advance() {
      if (this.isTyping) {
        this.finishTyping();
        return;
      }

      if (this.lineIndex + 1 < this.activeSceneLines.length) {
        this.lineIndex++;
        this._renderCurrentLine();
      } else {
        this.skipScene();
      }
    },

    skipScene() {
      clearInterval(this.typingTimer);
      this.isTyping = false;
      this.isOpen = false;
      SoundFX.click();
      if (this.onCompleteCallback) {
        const cb = this.onCompleteCallback;
        this.onCompleteCallback = null;
        cb();
      }
    },

    get currentLine() {
      return this.activeSceneLines[this.lineIndex] || null;
    },

    get currentSpeakerMeta() {
      const line = this.currentLine;
      if (!line || !this.storyData) {
        return { nombre: 'Dr. Escudo', rol: 'Equipo de Salud', colorEtiqueta: 'var(--color-secondary)' };
      }
      return this.storyData.personajes[line.habla] || {
        nombre: 'Dr. Escudo',
        rol: 'Equipo de Salud',
        colorEtiqueta: 'var(--color-secondary)'
      };
    },

    getSpriteUrl(charKey) {
      if (!this.storyData) return '';
      const base = this.storyData.config.rutaBaseImagenes;
      const ext = this.storyData.config.extension;
      const emo = this.cast[charKey]?.emocion || 'neutral';
      return `${base}${charKey}_${emo}.${ext}`;
    }
  };
}