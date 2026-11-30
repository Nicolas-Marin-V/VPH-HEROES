export const Validator = {
  /**
   * Selecciona N elementos aleatorios sin repetición usando Fisher-Yates.
   */
  pickRandomQuestions(bank, count = 3) {
    const copy = [...bank];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(count, copy.length));
  },

  /**
   * Evalúa una respuesta de opción múltiple sin penalizar el avance.
   * Detecta automáticamente si el usuario marcó "No estoy seguro/a".
   */
  evaluateMultipleChoice(question, selectedOptionId) {
    const selectedObj = question.opciones.find((o) => o.id === selectedOptionId);
    const isUnsure = selectedObj
      ? selectedObj.texto.toLowerCase().includes('no estoy seguro')
      : false;

    const isCorrect = selectedOptionId === question.respuestaCorrecta;

    let status = 'incorrect'; // 'correct' | 'incorrect' | 'unsure'
    let feedbackText = question.retroalimentacion.incorrecta;

    if (isCorrect) {
      status = 'correct';
      feedbackText = question.retroalimentacion.correcta;
    } else if (isUnsure) {
      status = 'unsure';
      feedbackText = question.retroalimentacion.noSeguro;
    }

    return {
      status,
      isCorrect,
      feedbackText,
      fuente: question.fuente,
      fechaRevision: question.fechaRevision
    };
  }
};