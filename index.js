// ============================================
// Game data
// ============================================
const CHOICES = ["rock", "paper", "scissors"];

const EMOJI = {
  rock: "👊",
  paper: "✋",
  scissors: "✌️",
};

// What each choice beats
const BEATS = {
  rock: "scissors",
  paper: "rock",
  scissors: "paper",
};

const RESULT_TEXT = {
  win: "YOU WIN!",
  lose: "YOU LOSE!",
  tie: "IT'S A TIE!",
};

// ============================================
// DOM references
// ============================================
const playerIcon = document.getElementById("playerIcon");
const computerIcon = document.getElementById("computerIcon");
const resultDisplay = document.getElementById("resultDisplay");
const playerScoreDisplay = document.getElementById("playerScore");
const computerScoreDisplay = document.getElementById("computerScoreDisplay");
const choiceButtons = document.querySelectorAll(".choice-btn");
const resetBtn = document.getElementById("resetBtn");
const themeToggle = document.getElementById("themeToggle");
const roundTracker = document.getElementById("roundTracker");
const arena = document.querySelector(".arena");

// ============================================
// State
// ============================================
let playerScore = 0;
let computerScore = 0;
let roundsPlayed = 0;
let matchOver = false;

const ROUNDS_PER_MATCH = 5;

const MATCH_RESULT_TEXT = {
  win: "🏆 YOU WIN THE MATCH!",
  lose: "💀 COMPUTER WINS THE MATCH",
  tie: "🤝 MATCH TIED",
};

// ============================================
// Core logic (unchanged rules: rock > scissors > paper > rock)
// ============================================
function getRandomChoice() {
  return CHOICES[Math.floor(Math.random() * CHOICES.length)];
}

function getOutcome(playerChoice, computerChoice) {
  if (playerChoice === computerChoice) return "tie";
  return BEATS[playerChoice] === computerChoice ? "win" : "lose";
}

// ============================================
// Display helpers
// ============================================
function setIcon(iconEl, emoji, outcome) {
  iconEl.textContent = emoji;
  iconEl.classList.remove("pulse-win", "pulse-lose", "pulse-tie");
  // Force reflow so the animation replays on repeated identical outcomes
  void iconEl.offsetWidth;
  iconEl.classList.add(`pulse-${outcome}`);
}

function setResultBanner(outcome) {
  resultDisplay.textContent = RESULT_TEXT[outcome];
  resultDisplay.classList.remove("win", "lose", "tie");
  resultDisplay.classList.add(outcome);
}

function updateScoreboard() {
  playerScoreDisplay.textContent = playerScore;
  computerScoreDisplay.textContent = computerScore;
}

function updateRoundTracker() {
  roundTracker.textContent =
    roundsPlayed >= ROUNDS_PER_MATCH
      ? `Match complete — ${ROUNDS_PER_MATCH} rounds played`
      : `Round ${roundsPlayed + 1} of ${ROUNDS_PER_MATCH}`;
}

function toggleButtons(disabled) {
  choiceButtons.forEach((btn) => (btn.disabled = disabled));
}

// ============================================
// Main game round
// ============================================
function playGame(playerChoice) {
  if (matchOver) return;

  const computerChoice = getRandomChoice();
  const outcome = getOutcome(playerChoice, computerChoice);

  setIcon(playerIcon, EMOJI[playerChoice], outcome);
  // Mirror the outcome for the rival icon so both pulse together,
  // just inverted for a win/lose (a tie stays a tie either way).
  const rivalOutcome = outcome === "win" ? "lose" : outcome === "lose" ? "win" : "tie";
  setIcon(computerIcon, EMOJI[computerChoice], rivalOutcome);

  setResultBanner(outcome);

  if (outcome === "win") playerScore++;
  if (outcome === "lose") computerScore++;
  updateScoreboard();

  roundsPlayed++;
  updateRoundTracker();

  // Briefly disable input so the pulse animation can be seen clearly
  toggleButtons(true);
  window.setTimeout(() => {
    if (roundsPlayed >= ROUNDS_PER_MATCH) {
      endMatch();
    } else {
      toggleButtons(false);
    }
  }, 350);
}

// ============================================
// Match end (after ROUNDS_PER_MATCH rounds)
// ============================================
function endMatch() {
  matchOver = true;

  const matchOutcome =
    playerScore > computerScore ? "win" : computerScore > playerScore ? "lose" : "tie";

  resultDisplay.textContent = MATCH_RESULT_TEXT[matchOutcome];
  resultDisplay.classList.remove("win", "lose", "tie");
  resultDisplay.classList.add(matchOutcome, "match-final");

  arena.classList.add("match-over");
}

// ============================================
// Reset
// ============================================
function resetMatch() {
  playerScore = 0;
  computerScore = 0;
  roundsPlayed = 0;
  matchOver = false;
  updateScoreboard();
  updateRoundTracker();

  playerIcon.textContent = "?";
  computerIcon.textContent = "?";
  playerIcon.classList.remove("pulse-win", "pulse-lose", "pulse-tie");
  computerIcon.classList.remove("pulse-win", "pulse-lose", "pulse-tie");

  resultDisplay.textContent = "Make your move";
  resultDisplay.classList.remove("win", "lose", "tie", "match-final");

  arena.classList.remove("match-over");
  toggleButtons(false);
}

resetBtn.addEventListener("click", resetMatch);

// ============================================
// Theme toggle (light / dark)
// ============================================
function getTheme() {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("rps-theme", theme);
  themeToggle.setAttribute("aria-pressed", theme === "light");
  themeToggle.setAttribute(
    "aria-label",
    theme === "light" ? "Switch to dark mode" : "Switch to light mode"
  );
}

themeToggle.addEventListener("click", () => {
  applyTheme(getTheme() === "light" ? "dark" : "light");
});

// Sync the accessible label/state with whatever the inline head script
// already applied before this file loaded.
applyTheme(getTheme());
