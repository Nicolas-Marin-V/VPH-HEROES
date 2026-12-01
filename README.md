# 🛡️ VPHéroes — Plataforma Educativa sobre el VPH

**VPHéroes** es una aplicación web educativa, interactiva y gamificada diseñada para informar sobre el Virus del Papiloma Humano (VPH), la prevención temprana y la vacunación, dirigida tanto a estudiantes (9 a 17 años) como a madres, padres y tutores.

---

## ✨ Características Principales

* **Doble Ruta de Aprendizaje:**
  * **Ruta de Estudiantes (9 a 17 años):** Aventura gamificada estilo Duolingo con 6 misiones progresivas, sistema de insignias (*Mi escudo de conocimiento*), narrativa tipo novela visual con 3 personajes (Valeria, Dr. Escudo y Don Papiloma) y minijuegos variados (opción múltiple, clasificación *Drag & Drop*, ordenamiento de líneas de tiempo y simulador de diálogos).
  * **Ruta de Madres, Padres y Tutores:** Consulta preventiva interactiva en formato roleplay con el Dr. Escudo (10 situaciones cotidianas sin calificación punitiva), diagnóstico educativo en 5 niveles de orientación y enlaces directos al Programa Ampliado de Inmunizaciones (PAI), Minsalud, OPS y OMS.
* **Rigor Clínico y Ético:**
  * Contenido 100% desacoplado en archivos JSON con filtro obligatorio de aprobación clínica 
  * Trazabilidad mediante enlaces a fuentes oficiales y fechas de revisión en cada actividad.
  * Cero recolección de datos personales, sin backend ni almacenamiento persistente en navegador.
  * Enfoque no punitivo (incluye la opción *"No estoy seguro/a"* como oportunidad de aprendizaje).
* **Accesibilidad e Interfaz:**
  * Escalado dinámico de tipografía (`100%`, `112%`, `125%`).
  * Modo oscuro / alto contraste adaptado a la paleta otoñal cálida.
  * Navegación dual en actividades de arrastre (soporte para ratón/táctil y botones accesibles).
  * Motor de efectos de sonido sintetizados mediante Web Audio API (sin archivos de audio externos y con botón de silencio).

---

## 🏗️ Arquitectura y Stack Tecnológico

El proyecto sigue una arquitectura cliente ligera (*zero-bloatware*) sin necesidad de compiladores ni dependencias pesadas:

* **Estructura:** HTML5 semántico.
* **Estilos:** Tailwind CSS (vía CDN) + Variables CSS centralizadas en `assets/css/styles.css`.
* **Reactividad:** Alpine.js (ES Modules).
* **Lógica:** Vanilla JavaScript modular (`src/`).
* **Datos:** Archivos JSON estáticos desacoplados (`data/`).

### Estructura de Carpetas

```text
VPHeroes/
├── index.html                  # Punto de entrada y vistas SPA
├── README.md                   # Documentación del proyecto
├── assets/
│   ├── css/
│   │   └── styles.css          # Paleta otoñal, tema oscuro y animaciones VN
│   └── img/
│       └── personajes/         # Sprites de Valeria, Dr. Escudo y Don Papiloma
├── data/
│   ├── historia.json           # Guiones de novela visual (prólogo y misiones)
│   ├── mision-1.json           # Banco de preguntas Misión 1 (Opción múltiple)
│   ├── mision-2.json           # Banco de tarjetas Misión 2 (Clasificador)
│   ├── mision-3.json           # Secuencia Misión 3 (Línea de tiempo)
│   ├── mision-4.json           # Secuencia Misión 4 (Línea de tiempo)
│   ├── mision-5.json           # Escenarios Misión 5 (Diálogos en familia)
│   ├── mision-6.json           # Banco de mitos Misión 6 (Clasificador)
│   ├── recursos-oficiales.json # Enlaces verificados para estudiantes
│   └── ruta-padres.json        # Cuestionario, reacciones y niveles para tutores
└── src/
    ├── app.js                  # Estado global de Alpine.js y enrutador de vistas
    ├── core/
    │   ├── soundFX.js          # Sintetizador de efectos de sonido (Web Audio API)
    │   └── validator.js        # Selección aleatoria y validación de respuestas
    ├── games/
    │   ├── classifier.js       # Motor de clasificación (Drag & Drop + clic)
    │   ├── multipleChoice.js   # Motor de opción múltiple y diálogos
    │   ├── parentQuiz.js       # Motor de consulta médica para padres/tutores
    │   ├── timelineOrder.js    # Motor de ordenamiento de secuencias
    │   └── visualNovel.js      # Motor de novela visual y efecto typewriter
    └── services/
        └── dataLoader.js       # Carga asíncrona y filtrado de aprobación clínica

Este proyecto fue programado por Nicolas Marin con la de Gemini Hydrogen 
