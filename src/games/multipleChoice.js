import { Validator } from '../core/validator.js';

export function createMultipleChoiceState() {
  return {
    questions: [],
    currentIndex: 0,
    selectedOptionId: null,
    evaluation: null, // { status, isCorrect, feedbackText, fuente, fechaRevision }
    isFinished: false,

    init(missionData) {
      const count = missionData.cantidadPorPartida || 3;
      this.questions = Validator.pickRandomQuestions(missionData.bancoPreguntas, count);
      this.currentIndex = 0;
      this.selectedOptionId = null;
      this.evaluation = null;
      this.isFinished = false;
    },

    get currentQuestion() {
      return this.questions[this.currentIndex] || null;
    },

    get progressPercent() {
      if (!this.questions.length) return 0;
      const answeredOffset = this.evaluation ? 1 : 0;
      return Math.round(((this.currentIndex + answeredOffset) / this.questions.length) * 100);
    },

    selectOption(optionId) {
      // No permitir cambiar opción una vez comprobada la pregunta
      if (this.evaluation) return;
      this.selectedOptionId = optionId;
    },

    checkAnswer() {
      if (!this.selectedOptionId || !this.currentQuestion) return;
      this.evaluation = Validator.evaluateMultipleChoice(
        this.currentQuestion,
        this.selectedOptionId
      );
    },

    nextStep() {
      if (this.currentIndex + 1 < this.questions.length) {
        this.currentIndex++;
        this.selectedOptionId = null;
        this.evaluation = null;
      } else {
        this.isFinished = true;
      }
    }
  };
}