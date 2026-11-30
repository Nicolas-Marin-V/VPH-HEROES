import Alpine from 'https://cdn.jsdelivr.net/npm/alpinejs@3.14.8/dist/module.esm.js';
import { DataLoader } from './services/dataLoader.js';
import { SoundFX } from './core/soundFX.js';
import { createMultipleChoiceState } from './games/multipleChoice.js';
import { createClassifierState } from './games/classifier.js';
import { createTimelineState } from './games/timelineOrder.js';
import { createVisualNovelState } from './games/visualNovel.js';
import { createParentQuizState } from './games/parentQuiz.js';

window.Alpine = Alpine;

window.vpHeroesApp = function () {
  return {
    currentView: 'welcome',
    highContrast: false,
    fontScale: 100,
    soundMuted: false,
    toastMessage: '',
    isLoadingMission: false,
    loadError: null,
    officialResources: null,

    activeGameMission: null,
    mcGame: createMultipleChoiceState(),
    clsGame: createClassifierState(),
    tlGame: createTimelineState(),
    vn: createVisualNovelState(),
    parentQuiz: createParentQuizState(),

    missions: [
      { id: 1, title: 'Conozcamos el VPH', icon: '🔬', badgeName: 'Explorador del VPH', badgeIcon: '🧭', mechanic: 'opcion_multiple', completed: false },
      { id: 2, title: 'El poder de prevenir', icon: '🛡️', badgeName: 'Constructor del escudo', badgeIcon: '⚒️', mechanic: 'clasificar', completed: false },
      { id: 3, title: '¿Por qué prevenir temprano?', icon: '⏳', badgeName: 'Guardián del futuro', badgeIcon: '🌱', mechanic: 'linea_tiempo', completed: false },
      { id: 4, title: 'Vacunarse sin miedo', icon: '🏥', badgeName: 'Preparado para preguntar', badgeIcon: '💬', mechanic: 'linea_tiempo', completed: false },
      { id: 5, title: 'Conversaciones que protegen', icon: '🤝', badgeName: 'Voz que protege', badgeIcon: '📣', mechanic: 'dialogo', completed: false },
      { id: 6, title: 'Detectives de mitos y tabúes', icon: '🕵️', badgeName: 'Detective de información', badgeIcon: '🔍', mechanic: 'clasificar', completed: false }
    ],

    async init() {
      this.officialResources = await DataLoader.loadOfficialResources();
      await this.vn.loadStory();
      await this.parentQuiz.load();
    },

    cycleFontSize() {
      SoundFX.click();
      const scales = [100, 112, 125];
      const nextIdx = (scales.indexOf(this.fontScale) + 1) % scales.length;
      this.fontScale = scales[nextIdx];
      document.documentElement.style.fontSize = `${this.fontScale}%`;
      const labels = { 100: 'Normal', 112: 'Grande', 125: 'Extra grande' };
      this.showToast(`Tamaño de letra: ${labels[this.fontScale]}`);
    },

    toggleContrast() {
      SoundFX.click();
      this.highContrast = !this.highContrast;
    },

    toggleSound() {
      this.soundMuted = !this.soundMuted;
      SoundFX.muted = this.soundMuted;
      if (!this.soundMuted) SoundFX.click();
    },

    playFeedbackSound(status) {
      if (status === 'correct') SoundFX.correct();
      else SoundFX.learn();
    },

    get completedCount() {
      return this.missions.filter((m) => m.completed).length;
    },

    get progressPercent() {
      return Math.round((this.completedCount / this.missions.length) * 100);
    },

    get activeMission() {
      return this.missions.find((m) => !m.completed) || this.missions[this.missions.length - 1];
    },

    get currentGameProgress() {
      if (!this.activeGameMission) return 0;
      const m = this.activeGameMission.mechanic;
      if (m === 'opcion_multiple' || m === 'dialogo') return this.mcGame.progressPercent;
      if (m === 'clasificar') return this.clsGame.progressPercent;
      if (m === 'linea_tiempo') return this.tlGame.evaluation ? 100 : 40;
      return 0;
    },

    get isCurrentGameFinished() {
      if (!this.activeGameMission) return false;
      const m = this.activeGameMission.mechanic;
      if (m === 'opcion_multiple' || m === 'dialogo') return this.mcGame.isFinished;
      if (m === 'clasificar') return this.clsGame.isFinished;
      if (m === 'linea_tiempo') return this.tlGame.isFinished;
      return false;
    },

    isNextMission(id) {
      const next = this.missions.find((m) => !m.completed);
      return next ? next.id === id : false;
    },

    getZigzagOffset(index) {
      const pattern = [0, 48, 72, 24, -48, -24];
      return pattern[index % pattern.length];
    },

    // Ruta 1: Estudiantes
    startAdventure() {
      SoundFX.click();
      this.currentView = 'map';
      this.vn.playScene('prologo');
    },

    // Ruta 2: Madres, Padres o Tutores usando el motor VN oficial
    startParentRoute() {
      SoundFX.click();
      this.parentQuiz.reset();
      this.currentView = 'parentQuiz';
      if (this.parentQuiz.data?.bienvenidaConsulta) {
        this.vn.playDynamicLines(this.parentQuiz.data.bienvenidaConsulta);
      }
    },

    selectParentOption(idx) {
      SoundFX.click();
      this.parentQuiz.selectOption(idx);
    },

    nextParentStep() {
      const q = this.parentQuiz.currentQuestion;
      const chosenIdx = this.parentQuiz.selectedOptionIndex;
      if (!q || chosenIdx === null) return;

      SoundFX.click();
      const reactionObj = q.opciones[chosenIdx]?.reaccion;
      const isLastQuestion = this.parentQuiz.currentIndex + 1 >= this.parentQuiz.questions.length;

      const reactionLine = reactionObj
        ? [{ habla: 'medico', emocion: reactionObj.emocion || 'neutral', texto: reactionObj.texto }]
        : [];

      if (!isLastQuestion) {
        this.vn.playDynamicLines(reactionLine, () => {
          this.parentQuiz.currentIndex++;
        });
      } else {
        // En la última pregunta encadenamos la reacción y luego el diálogo final de diagnóstico
        const finalDialogue = this.parentQuiz.resultTier?.dialogoFinal || [];
        this.vn.playDynamicLines([...reactionLine, ...finalDialogue], () => {
          SoundFX.badge();
          this.parentQuiz.isFinished = true;
        });
      }
    },

    async openMission(mission) {
      SoundFX.click();
      this.activeGameMission = mission;
      this.loadError = null;
      this.isLoadingMission = true;
      this.currentView = 'game';

      try {
        const data = await DataLoader.loadMissionData(mission.id);
        if (mission.mechanic === 'opcion_multiple' || mission.mechanic === 'dialogo') {
          this.mcGame.init(data);
        } else if (mission.mechanic === 'clasificar') {
          this.clsGame.init(data);
        } else if (mission.mechanic === 'linea_tiempo') {
          this.tlGame.init(data);
        }
        this.vn.playScene(`mision_${mission.id}_intro`);
      } catch (err) {
        this.loadError = err.message || 'No se pudo cargar el contenido de esta misión.';
      } finally {
        this.isLoadingMission = false;
      }
    },

    selectMcOption(id) {
      SoundFX.click();
      this.mcGame.selectOption(id);
    },
    checkMcAnswer() {
      this.mcGame.checkAnswer();
      if (this.mcGame.evaluation) this.playFeedbackSound(this.mcGame.evaluation.status);
    },
    classifyItem(catId) {
      const status = this.clsGame.chooseCategory(catId);
      if (status) this.playFeedbackSound(status);
    },
    moveTimeline(index, dir) {
      SoundFX.click();
      if (dir === 'up') this.tlGame.moveUp(index);
      else this.tlGame.moveDown(index);
    },
    dropTimeline(targetIndex) {
      SoundFX.click();
      this.tlGame.onDrop(targetIndex);
    },
    checkTimelineOrder() {
      const status = this.tlGame.checkOrder();
      this.playFeedbackSound(status);
    },

    finishCurrentMission() {
      SoundFX.badge();
      const finishedId = this.activeGameMission?.id;
      if (this.activeGameMission) {
        this.activeGameMission.completed = true;
        this.showToast(`¡Insignia "${this.activeGameMission.badgeName}" obtenida!`);
      }
      this.activeGameMission = null;
      this.currentView = 'map';
      if (finishedId) {
        this.vn.playScene(`mision_${finishedId}_outro`);
      }
    },

    exitGame() {
      SoundFX.click();
      this.activeGameMission = null;
      this.currentView = 'map';
    },

    openNextStep() {
      SoundFX.click();
      if (this.completedCount === this.missions.length) {
        this.currentView = 'nextStep';
      } else {
        this.showToast('Debes recolectar las 6 insignias para desbloquear "Mi siguiente paso".');
      }
    },

    confirmReset() {
      SoundFX.click();
      if (this.completedCount === 0) {
        this.currentView = 'welcome';
        return;
      }
      if (confirm('¿Quieres volver al inicio? Se borrará el progreso de esta sesión.')) {
        this.missions.forEach((m) => (m.completed = false));
        this.currentView = 'welcome';
      }
    },

    showToast(msg) {
      this.toastMessage = msg;
      setTimeout(() => {
        if (this.toastMessage === msg) this.toastMessage = '';
      }, 3200);
    }
  };
};

Alpine.start();