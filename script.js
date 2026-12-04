const screens = {
  intro: document.getElementById("screen-intro"),
  game: document.getElementById("screen-game"),
  result: document.getElementById("screen-result"),
  letter: document.getElementById("screen-letter"),
};

const btnStart = document.getElementById("btn-start");
const btnOpen = document.getElementById("btn-open");
const btnRetry = document.getElementById("btn-retry");
const btnYes = document.getElementById("btn-yes");
const btnNo = document.getElementById("btn-no");
const btnBack = document.getElementById("btn-back");

const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("timer");
const progressFill = document.getElementById("progress-fill");
const playfield = document.getElementById("playfield");
const playfieldHint = document.getElementById("playfield-hint");
const gameStatus = document.getElementById("game-status");

const resultEmoji = document.getElementById("result-emoji");
const resultTitle = document.getElementById("result-title");
const resultCopy = document.getElementById("result-copy");
const resultScore = document.getElementById("result-score");
const resultTime = document.getElementById("result-time");

const question = document.getElementById("question");
const answerYes = document.getElementById("answer-yes");
const answerNo = document.getElementById("answer-no");

const TARGET_SCORE = 10;
const GAME_SECONDS = 20;
const MAX_HEARTS = 3;

const state = {
  playing: false,
  score: 0,
  timeLeft: GAME_SECONDS,
  hearts: new Set(),
  spawnTimer: null,
  countdownTimer: null,
};

function showScreen(name) {
  Object.values(screens).forEach((screen) => {
    screen.classList.remove("screen--active");
  });

  screens[name].classList.add("screen--active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function updateHud() {
  scoreEl.textContent = state.score;
  timerEl.textContent = state.timeLeft;
  progressFill.style.width = `${Math.min((state.score / TARGET_SCORE) * 100, 100)}%`;
}

function spawnHeart() {
  if (!state.playing || state.hearts.size >= MAX_HEARTS) return;

  const area = playfield.getBoundingClientRect();
  const size = 61;
  const padding = 10;
  const maxX = Math.max(area.width - size - padding * 2, 0);
  const maxY = Math.max(area.height - size - padding * 2, 0);

  const heart = document.createElement("button");
  heart.type = "button";
  heart.className = "heart";
  heart.setAttribute("aria-label", "Tangkap hati");
  heart.textContent = randomItem(["💖", "💘", "💜", "💙", "🩷", "❤️"]);

  heart.style.left = `${Math.random() * maxX + padding}px`;
  heart.style.top = `${Math.random() * maxY + padding}px`;

  const remove = () => removeHeart(heart);

  heart.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    catchHeart(heart);
  });

  heart.addEventListener("click", () => catchHeart(heart));

  playfield.appendChild(heart);
  state.hearts.add(heart);
  playfieldHint.classList.add("is-hidden");

  window.setTimeout(remove, 1600);
}

function removeHeart(heart) {
  if (!heart || heart.dataset.dead === "true") return;

  heart.dataset.dead = "true";
  state.hearts.delete(heart);
  heart.classList.add("is-gone");

  window.setTimeout(() => heart.remove(), 220);
}

function catchHeart(heart) {
  if (!state.playing || heart.dataset.dead === "true") return;

  removeHeart(heart);
  state.score += 1;
  updateHud();

  if (state.score >= TARGET_SCORE) {
    endGame(true);
  }
}

function startGame() {
  clearGameTimers();
  playfield.querySelectorAll(".heart").forEach((heart) => heart.remove());
  state.hearts.clear();

  state.playing = true;
  state.score = 0;
  state.timeLeft = GAME_SECONDS;

  updateHud();
  playfieldHint.classList.remove("is-hidden");
  gameStatus.textContent = "Hati bakal muncul random. Siap-siap ya.";

  showScreen("game");

  spawnHeart();
  state.spawnTimer = window.setInterval(spawnHeart, 500);
  state.countdownTimer = window.setInterval(() => {
    state.timeLeft -= 1;

    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHud();
      endGame(false);
      return;
    }

    updateHud();
  }, 1000);
}

function clearGameTimers() {
  window.clearInterval(state.spawnTimer);
  window.clearInterval(state.countdownTimer);
  state.spawnTimer = null;
  state.countdownTimer = null;
}

function endGame(won) {
  if (!state.playing) return;

  state.playing = false;
  clearGameTimers();

  state.hearts.forEach((heart) => removeHeart(heart));
  state.hearts.clear();

  resultEmoji.textContent = won ? "🏆" : "⏳";
  resultTitle.textContent = won ? "Mission Clear!" : "Time's Up!";
  resultCopy.textContent = won
    ? "Kamu berhasil nangkep 10 hati. Kayaknya ada satu hati lagi yang ikut ketangkep, deh. 😌"
    : "Waktu habis, tapi pesannya tetap kebuka. Aku gak tega bikin kamu nunggu—anggap ini plot armor. 😄";
  resultScore.textContent = `${state.score}/${TARGET_SCORE}`;
  resultTime.textContent = `${state.timeLeft}s`;
  btnOpen.textContent = won ? "Buka Pesan 💌" : "Buka Pesan Juga 💌";

  showScreen("result");
}

function resetLetter() {
  question.hidden = false;
  answerYes.hidden = true;
  answerNo.hidden = true;
}

function launchConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const colors = ["#ff4fd8", "#8b5cff", "#4dfcff", "#c6ff4d", "#ffffff"];

  for (let i = 0; i < 70; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.setProperty("--drift", `${Math.random() * 160 - 80}px`);
    piece.style.animationDuration = `${2.2 + Math.random() * 2.2}s`;
    piece.style.animationDelay = `${Math.random() * 0.45}s`;
    piece.style.opacity = `${0.65 + Math.random() * 0.35}`;

    document.body.appendChild(piece);
    window.setTimeout(() => piece.remove(), 5200);
  }
}

btnStart.addEventListener("click", startGame);
btnRetry.addEventListener("click", startGame);

btnOpen.addEventListener("click", () => {
  resetLetter();
  showScreen("letter");
});

btnYes.addEventListener("click", () => {
  question.hidden = true;
  answerNo.hidden = true;
  answerYes.hidden = false;
  launchConfetti();
  answerYes.scrollIntoView({ behavior: "smooth", block: "center" });
});

btnNo.addEventListener("click", () => {
  question.hidden = true;
  answerYes.hidden = true;
  answerNo.hidden = false;
  answerNo.scrollIntoView({ behavior: "smooth", block: "center" });
});

btnBack.addEventListener("click", () => {
  answerNo.hidden = true;
  question.hidden = false;
  question.scrollIntoView({ behavior: "smooth", block: "center" });
});
