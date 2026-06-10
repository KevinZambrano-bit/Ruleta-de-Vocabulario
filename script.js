const WORDS = [
  "apple", "dog", "cat", "house", "school",
  "water", "book", "teacher", "computer", "music",
  "sun", "moon", "tree", "car", "ball",
  "fish", "bird", "hand", "milk", "door"
];

const COLORS = ["#7b5cff", "#5ce1a6", "#ffcf5c", "#ff6b81", "#4dc4ff"];

const canvas      = document.getElementById("wheel");
const ctx         = canvas.getContext("2d");
const spinBtn     = document.getElementById("spinBtn");
const listenBtn   = document.getElementById("listenBtn");
const recordBtn   = document.getElementById("recordBtn");
const selectedEl  = document.getElementById("selectedWord");
const feedbackEl  = document.getElementById("feedback");
const feedbackTxt = document.getElementById("feedbackText");
const statusHint  = document.getElementById("statusHint");
const scoreEl     = document.getElementById("score");
const hitsEl      = document.getElementById("hits");
const errorsEl    = document.getElementById("errors");

let currentAngle = 0;
let spinning     = false;
let currentWord  = null;
let score = 0, hits = 0, errors = 0;

const sliceAngle = (2 * Math.PI) / WORDS.length;

function drawWheel() {
  const size   = canvas.width;
  const center = size / 2;
  const radius = center - 6;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(center, center);
  ctx.rotate(currentAngle);

  WORDS.forEach((word, i) => {
    const start = i * sliceAngle;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, start, start + sliceAngle);
    ctx.closePath();
    ctx.fillStyle = COLORS[i % COLORS.length];
    ctx.fill();

    ctx.save();
    ctx.rotate(start + sliceAngle / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "#15102b";
    ctx.font = "bold 16px 'Segoe UI', sans-serif";
    ctx.fillText(word, radius - 16, 6);
    ctx.restore();
  });

  ctx.restore();
}

function spin() {
  if (spinning) return;
  spinning = true;
  resetUI();

  const duration  = 4200;
  const startAng  = currentAngle;
  const extra     = (5 + Math.random() * 4) * 2 * Math.PI;
  const target    = startAng + extra;
  const startTime = performance.now();

  function animate(now) {
    const elapsed  = now - startTime;
    const t        = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - t, 3);
    currentAngle   = startAng + extra * eased;
    drawWheel();

    if (t < 1) {
      requestAnimationFrame(animate);
    } else {
      spinning = false;
      onSpinEnd();
    }
  }
  requestAnimationFrame(animate);
}

function onSpinEnd() {
  const normalized = (currentAngle % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
  const pointer    = (3 * Math.PI / 2 - normalized + 2 * Math.PI) % (2 * Math.PI);
  const index      = Math.floor(pointer / sliceAngle) % WORDS.length;

  currentWord = WORDS[index];
  selectedEl.textContent = currentWord;

  speak(currentWord);
  listenBtn.disabled = false;
  recordBtn.disabled = false;
  setFeedback("info", `Escucha "${currentWord}" y presiona el micrófono para repetirla.`);
  statusHint.textContent = "Presiona 🎤 y di la palabra en voz alta.";
}

function speak(word) {
  if (!("speechSynthesis" in window)) {
    setFeedback("error", "Tu navegador no soporta síntesis de voz.");
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(word);
  utter.lang = "en-US";
  utter.rate = 0.9;
  window.speechSynthesis.speak(utter);
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang           = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;

  recognition.onstart      = () => setFeedback("info", "🎤 Escuchando… di la palabra ahora.");
  recognition.onspeechstart = () => setFeedback("info", "🎤 Te escucho…");

  recognition.onresult = (event) => {
    const alternatives = [];
    for (let i = 0; i < event.results[0].length; i++) {
      alternatives.push(event.results[0][i].transcript.trim().toLowerCase());
    }
    checkPronunciation(alternatives);
  };

  recognition.onerror = (event) => {
    stopListeningUI();
    switch (event.error) {
      case "no-speech":
        setFeedback("error", "No se escuchó nada. Presiona 🎤 y habla más cerca del micrófono.");
        break;
      case "not-allowed":
      case "service-not-allowed":
        setFeedback("error", "Permiso de micrófono denegado. Habilítalo en el candado de la barra de direcciones.");
        break;
      case "audio-capture":
        setFeedback("error", "No se detectó micrófono. Conecta o habilita uno y reintenta.");
        break;
      case "network":
        setFeedback("error", "Error de red: el reconocimiento necesita INTERNET y abrir la app desde http://localhost (no como archivo). Revisa la nota de abajo.");
        statusHint.textContent = "Sirve la app con un servidor local y verifica tu conexión.";
        break;
      default:
        setFeedback("error", "Error de reconocimiento: " + event.error);
    }
  };

  recognition.onend = () => stopListeningUI();
} else {
  recordBtn.addEventListener("click", () => {
    setFeedback("error", "Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge.");
  });
}

function startListening() {
  if (!recognition || !currentWord || spinning) return;
  try {
    setFeedback("info", "Escuchando… di la palabra ahora.");
    recordBtn.classList.add("is-listening");
    recordBtn.textContent = "● Escuchando…";
    recognition.start();
  } catch (e) {
  }
}

function stopListeningUI() {
  recordBtn.classList.remove("is-listening");
  recordBtn.textContent = "🎤 Pronunciar";
}

function checkPronunciation(alternatives) {
  const expected = currentWord.toLowerCase();
  const acerto = alternatives.some(alt => alt === expected || alt.includes(expected));

  if (acerto) {
    hits++;
    score += 10;
    setFeedback("ok", `✅ ¡Correcto! Pronunciaste "${currentWord}".`);
  } else {
    errors++;
    const dicho = alternatives[0] ? `(escuché: "${alternatives[0]}")` : "";
    setFeedback("error", `❌ Inténtalo otra vez. Era "${currentWord}". ${dicho}`);
  }
  updateScore();
  statusHint.textContent = "Gira de nuevo para otra palabra.";
}

function setFeedback(state, message) {
  feedbackEl.dataset.state = state;
  feedbackTxt.textContent  = message;
}

function updateScore() {
  scoreEl.textContent  = score;
  hitsEl.textContent   = hits;
  errorsEl.textContent = errors;
}

function resetUI() {
  setFeedback("idle", "Girando la ruleta…");
  listenBtn.disabled = true;
  recordBtn.disabled = true;
  statusHint.textContent = "La ruleta está girando…";
}

spinBtn.addEventListener("click", spin);
listenBtn.addEventListener("click", () => currentWord && speak(currentWord));
if (recognition) recordBtn.addEventListener("click", startListening);

drawWheel();

if (location.protocol === "file:") {
  setFeedback("info", "⚠️ Abriste la app como archivo. Para que el micrófono funcione, ábrela desde un servidor local (http://localhost).");
  statusHint.textContent = "Consulta el README: ejecuta 'python -m http.server' y entra a http://localhost:8000";
}
