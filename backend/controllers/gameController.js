const { generateHint } = require("../services/geminiService");

// =====================
// IN-MEMORY GAME STATE
// =====================
let currentGame = {
  secretWord: "",
  attemptsLeft: 0,
  isGameOver: false,
  hintsLeft: 2,
  usedFallbackHints: [],
};

// =====================
// WORD LISTS
// =====================
const WORDS = {
  easy: ["TREE", "FISH", "MOON"],
  medium: ["APPLE", "BRAIN", "PLANT"],
  hard: ["ORANGE", "PUZZLE", "OBJECT"],
};

// =====================
// START GAME
// =====================
const startGame = (req, res) => {
  const { difficulty } = req.body;

  if (!WORDS[difficulty]) {
    return res.status(400).json({ message: "Invalid difficulty level" });
  }

  let maxAttempts = 6;
  if (difficulty === "easy") maxAttempts = 7;
  if (difficulty === "hard") maxAttempts = 5;

  const words = WORDS[difficulty];
  currentGame.secretWord = words[Math.floor(Math.random() * words.length)];
  currentGame.attemptsLeft = maxAttempts;
  currentGame.isGameOver = false;
  currentGame.hintsLeft = 2;
  currentGame.usedFallbackHints = [];

  res.json({
    message: "Game started",
    wordLength: currentGame.secretWord.length,
    maxAttempts,
  });
};

// =====================
// GUESS WORD
// =====================
const guessWord = (req, res) => {
  const { guess } = req.body;

  if (!currentGame.secretWord) {
    return res.status(400).json({ message: "Game not started" });
  }

  if (!guess || guess.length !== currentGame.secretWord.length) {
    return res.status(400).json({ message: "Invalid guess length" });
  }

  if (currentGame.isGameOver) {
    return res.status(400).json({ message: "Game is already over" });
  }

  const secret = currentGame.secretWord;
  const result = Array(secret.length).fill("gray");
  const freq = {};

  // First pass → green
  for (let i = 0; i < secret.length; i++) {
    if (guess[i] === secret[i]) {
      result[i] = "green";
    } else {
      freq[secret[i]] = (freq[secret[i]] || 0) + 1;
    }
  }

  // Second pass → yellow
  for (let i = 0; i < secret.length; i++) {
    if (result[i] === "gray" && freq[guess[i]] > 0) {
      result[i] = "yellow";
      freq[guess[i]]--;
    }
  }

  currentGame.attemptsLeft--;

  if (guess === secret) {
    currentGame.isGameOver = true;
    return res.json({
      result,
      status: "WIN",
      attemptsLeft: currentGame.attemptsLeft,
    });
  }

  if (currentGame.attemptsLeft === 0) {
    currentGame.isGameOver = true;
    return res.json({
      result,
      status: "LOSE",
      secretWord: secret,
    });
  }

  res.json({
    result,
    status: "IN_PROGRESS",
    attemptsLeft: currentGame.attemptsLeft,
  });
};

// =====================
// AI HINT (SMART FALLBACK)
// =====================
const getHint = async (req, res) => {
  if (!currentGame.secretWord) {
    return res.status(400).json({ message: "Game not started" });
  }

  if (currentGame.hintsLeft <= 0) {
    return res.status(403).json({
      message: "No hints remaining",
      hintsLeft: 0,
    });
  }

  currentGame.hintsLeft--;

  try {
    const hint = await generateHint(currentGame.secretWord);
    return res.json({
      hint,
      source: "AI",
      hintsLeft: currentGame.hintsLeft,
    });
  } catch (error) {
    // 🔹 SMART NON-REPEATING FALLBACK HINTS
    const fallbackHintGenerators = [
      () => "This word is commonly used in everyday conversations.",
      () =>
        "You might encounter this word when people talk about thinking or actions.",
      () =>
        "This word represents an abstract idea rather than a physical object.",
      () =>
        "The word is often used in educational or problem-solving contexts.",
      () =>
        "This word describes something conceptual rather than something you can touch.",
    ];

    // filter unused hints
    const availableHints = fallbackHintGenerators.filter(
      (_, index) => !currentGame.usedFallbackHints.includes(index)
    );

    if (availableHints.length === 0) {
      return res.json({
        hint: "No more unique hints available.",
        source: "fallback",
        hintsLeft: currentGame.hintsLeft,
      });
    }

    const randomIndex = Math.floor(Math.random() * availableHints.length);
    const hintIndex = fallbackHintGenerators.indexOf(
      availableHints[randomIndex]
    );

    currentGame.usedFallbackHints.push(hintIndex);

    const hint = availableHints[randomIndex]();

    return res.json({
      hint,
      source: "fallback",
      hintsLeft: currentGame.hintsLeft,
    });
  }
};

// =====================
// EXPORTS
// =====================
module.exports = {
  startGame,
  guessWord,
  getHint,
};
