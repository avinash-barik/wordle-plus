const express = require("express");
const router = express.Router();

const {
  startGame,
  guessWord,
  getHint,
} = require("../controllers/gameController");

router.post("/start", startGame);
router.post("/guess", guessWord);
router.get("/hint", getHint);

module.exports = router;
