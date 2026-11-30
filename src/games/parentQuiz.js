export function createParentQuizState() {
  return {
    data: null,
    currentIndex: 0,
    answers: {},
    isFinished: false,

    async load() {
      try {
        const res = await fetch('./data/ruta-padres.json');
        if (!res.ok) throw new Error('No se pudo cargar ruta-padres.json');
        this.data = await res.json();
      } catch (e) {
        console.error('[ParentQuiz Error]:', e);
      }
    },

    reset() {
      this.currentIndex = 0;
      this.answers = {};
      this.isFinished = false;
    },

    get questions() {
      return this.data?.preguntas || [];
    },

    get currentQuestion() {
      return this.questions[this.currentIndex] || null;
    },

    get selectedOptionIndex() {
      if (!this.currentQuestion) return null;
      const val = this.answers[this.currentQuestion.id];
      return val !== undefined ? val : null;
    },

    get progressPercent() {
      if (!this.questions.length) return 0;
      if (this.isFinished) return 100;
      return Math.round((this.currentIndex / this.questions.length) * 100);
    },

    selectOption(optIndex) {
      if (!this.currentQuestion) return;
      this.answers[this.currentQuestion.id] = optIndex;
    },

    prevQuestion() {
      if (this.currentIndex > 0) {
        this.currentIndex--;
      }
    },

    get totalScore() {
      return this.questions.reduce((acc, q) => {
        const chosenIdx = this.answers[q.id];
        if (chosenIdx !== undefined && q.opciones[chosenIdx]) {
          return acc + (q.opciones[chosenIdx].puntos || 0);
        }
        return acc;
      }, 0);
    },

    get maxScore() {
      return this.questions.length * 2;
    },

    get resultTier() {
      const score = this.totalScore;
      const tiers = this.data?.nivelesResultado || [];
      return (
        tiers.find((t) => score >= t.minPuntos && score <= t.maxPuntos) ||
        tiers[0] ||
        null
      );
    },

    get doctorSummarySpriteUrl() {
      if (!this.data || !this.resultTier) return '';
      return `${this.data.rutaImagenDoctor}${this.resultTier.emocionResumen}.${this.data.extensionImagen}`;
    }
  };
}