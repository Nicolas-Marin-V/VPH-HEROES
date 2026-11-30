export const DataLoader = {
  async loadMissionData(missionId) {
    try {
      const response = await fetch(`./data/mision-${missionId}.json`);
      if (!response.ok) {
        throw new Error(`No se pudo cargar la misión ${missionId} (HTTP ${response.status})`);
      }

      const data = await response.json();

      // Caso especial: Misiones de línea de tiempo / secuencia (Misiones 3 y 4)
      if (data.tipoMecanica === 'linea_tiempo') {
        if (data.estadoRevision !== 'aprobado') {
          throw new Error(`La misión ${missionId} aún está en revisión clínica.`);
        }
        return data;
      }

      // Caso estándar: Bancos de preguntas (Misiones 1, 2, 5 y 6)
      const preguntasAprobadas = (data.bancoPreguntas || []).filter(
        (item) => item.estadoRevision === 'aprobado'
      );

      if (preguntasAprobadas.length === 0) {
        throw new Error(`La misión ${missionId} no tiene preguntas aprobadas disponibles.`);
      }

      return {
        ...data,
        bancoPreguntas: preguntasAprobadas
      };
    } catch (error) {
      console.error('[DataLoader Error]:', error);
      throw error;
    }
  },

  async loadOfficialResources() {
    try {
      const response = await fetch('./data/recursos-oficiales.json');
      if (!response.ok) throw new Error('Error cargando recursos oficiales');
      return await response.json();
    } catch (error) {
      console.error('[DataLoader Error]:', error);
      return null;
    }
  }
};