export function createTimelineState() {
  return {
    title: '',
    instruction: '',
    correctOrder: [],
    userSteps: [],
    evaluation: null,
    isFinished: false,
    fuente: '',
    fechaRevision: '',
    draggedIndex: null,
    dragOverIndex: null,

    init(missionData) {
      this.title = missionData.titulo;
      this.instruction = missionData.instruccion;
      this.correctOrder = missionData.pasosOrdenados || [];
      this.fuente = missionData.fuente;
      this.fechaRevision = missionData.fechaRevision;
      this.retroFinal = missionData.retroalimentacionFinal;
      this.evaluation = null;
      this.isFinished = false;
      this.draggedIndex = null;
      this.dragOverIndex = null;

      const shuffled = [...this.correctOrder];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      if (shuffled.every((s, idx) => s.id === this.correctOrder[idx].id) && shuffled.length > 1) {
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
      }
      this.userSteps = shuffled.map((s) => ({
        id: s.id,
        textoLimpio: s.texto.replace(/^\d+\.\s*/, '')
      }));
    },

    onDragStart(index) {
      if (this.evaluation) return;
      this.draggedIndex = index;
    },

    onDragOver(index) {
      if (this.evaluation || this.draggedIndex === null) return;
      this.dragOverIndex = index;
    },

    onDrop(targetIndex) {
      if (this.evaluation || this.draggedIndex === null || this.draggedIndex === targetIndex) {
        this.draggedIndex = null;
        this.dragOverIndex = null;
        return;
      }
      const updated = [...this.userSteps];
      const [movedItem] = updated.splice(this.draggedIndex, 1);
      updated.splice(targetIndex, 0, movedItem);
      this.userSteps = updated;
      this.draggedIndex = null;
      this.dragOverIndex = null;
    },

    onDragEnd() {
      this.draggedIndex = null;
      this.dragOverIndex = null;
    },

    moveUp(index) {
      if (this.evaluation || index <= 0) return;
      const temp = this.userSteps[index];
      this.userSteps[index] = this.userSteps[index - 1];
      this.userSteps[index - 1] = temp;
    },

    moveDown(index) {
      if (this.evaluation || index >= this.userSteps.length - 1) return;
      const temp = this.userSteps[index];
      this.userSteps[index] = this.userSteps[index + 1];
      this.userSteps[index + 1] = temp;
    },

    checkOrder() {
      const allCorrect = this.userSteps.every(
        (step, idx) => step.id === this.correctOrder[idx].id
      );

      if (allCorrect) {
        this.evaluation = {
          status: 'correct',
          feedbackText: this.retroFinal,
          fuente: this.fuente,
          fechaRevision: this.fechaRevision
        };
      } else {
        this.userSteps = this.correctOrder.map((s) => ({
          id: s.id,
          textoLimpio: s.texto.replace(/^\d+\.\s*/, '')
        }));
        this.evaluation = {
          status: 'incorrect',
          feedbackText: 'Aquí tienes el orden recomendado paso a paso para que lo tengas claro: ' + this.retroFinal,
          fuente: this.fuente,
          fechaRevision: this.fechaRevision
        };
      }
      return this.evaluation.status;
    },

    complete() {
      this.isFinished = true;
    }
  };
}