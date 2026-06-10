# 🎯 Ruleta de Vocabulario en Inglés

Aplicación web interactiva desarrollada para el **Parcial 3 – Desarrollo de Bases de Datos** (Uniputumayo).
Permite practicar la pronunciación de palabras en inglés combinando una ruleta animada, síntesis de voz y reconocimiento de voz del navegador.

## ✨ Funcionalidades

- 🎡 **Ruleta de 20 secciones**, cada una con una palabra sencilla en inglés.
- 🌀 **Animación de giro** con desaceleración suave y selección aleatoria.
- 🔊 **Pronunciación automática** de la palabra (síntesis de voz, `SpeechSynthesis`).
- 🎤 **Reconocimiento de voz** (`SpeechRecognition`) que escucha al estudiante y compara su pronunciación.
- ✅ **Retroalimentación visual** de acierto / error.
- 🏆 **Marcador** con puntaje, número de aciertos y errores.
- 📱 Diseño **responsive** y moderno.

## 🧰 Tecnologías

- HTML5
- CSS3
- JavaScript (Vanilla)
- Web Speech API (`SpeechSynthesis` + `SpeechRecognition`)
- Canvas 2D (dibujo de la ruleta)

## ▶️ Cómo ejecutar

1. Clona o descarga este repositorio.
2. Abre el archivo `index.html` en **Google Chrome** o **Microsoft Edge**
   (el reconocimiento de voz no está disponible en todos los navegadores).
3. Concede el permiso de **micrófono** cuando el navegador lo solicite.
4. Presiona **SPIN**, escucha la palabra y repítela con el micrófono.

> 💡 Recomendado servir con un servidor local para evitar restricciones:
> ```bash
> python -m http.server 8000
> # luego abre http://localhost:8000
> ```

## 📁 Estructura

```
app-ruleta-vocabulario/
├── index.html    # Estructura de la página
├── styles.css    # Estilos y diseño visual
└── script.js     # Lógica: ruleta, voz y puntaje
```

## 👤 Autor

Estudiante de Uniputumayo — Desarrollo de Bases de Datos.
