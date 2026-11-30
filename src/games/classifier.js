import { Validator } from '../core/validator.js';

export function createClassifierState() {
  return {
    items: [],
    categories: [],
    currentIndex: 0,
    selectedCategory: null,
    evaluation: null,
    isFinished: false,
    isDraggingOver: null,

    init(missionData) {
      const count = missionData.cantidadPorPartida || 4;
      this.items = Validator.pickRandomQuestions(missionData.bancoPreguntas, count);
      this.categories = missionData.categorias || [];
      this.currentIndex = 0;
      this.selectedCategory = null;
      this.evaluation = null;
      this.isFinished = false;
      this.isDraggingOver = null;
    },

    get currentItem() {
      return this.items[this.currentIndex] || null;
    },

    get progressPercent() {
      if (!this.items.length) return 0;
      const offset = this.evaluation ? 1 : 0;
      return Math.round(((this.currentIndex + offset) / this.items.length) * 100);
    },

    chooseCategory(catId) {
      if (this.evaluation || !this.currentItem) return;
      this.selectedCategory = catId;

      const isUnsure = catId === 'NO_SEGURO';
      const isCorrect = catId === this.currentItem.respuestaCorrecta;

      let status = 'incorrect';
      let feedbackText = this.currentItem.retroalimentacion.incorrecta;

      if (isCorrect) {
        status = 'correct';
        feedbackText = this.currentItem.retroalimentacion.correcta;
      } else if (isUnsure) {
        status = 'unsure';
        feedbackText = this.currentItem.retroalimentacion.noSeguro;
      }

      this.evaluation = {
        status,
        isCorrect,
        feedbackText,
        fuente: this.currentItem.fuente,
        fechaRevision: this.currentItem.fechaRevision
      };
      return status;
    },

    nextStep() {
      if (this.currentIndex + 1 < this.items.length) {
        this.currentIndex++;
        this.selectedCategory = null;
        this.evaluation = null;
      } else {
        this.isFinished = true;
      }
    }
  };
}