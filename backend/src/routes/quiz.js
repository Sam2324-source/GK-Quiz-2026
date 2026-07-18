const express = require("express");
const router = express.Router();
const {
  getQuizConfig,
  startQuiz,
  getQuestions,
  saveAnswer,
  submitQuiz,
} = require("../controllers/quizController");
const { authMiddleware } = require("../middleware/auth");

router.get("/config", authMiddleware, getQuizConfig);
router.post("/start", authMiddleware, startQuiz);
router.get("/questions/:attemptId", authMiddleware, getQuestions);
router.post("/answer", authMiddleware, saveAnswer);
router.post("/submit", authMiddleware, submitQuiz);

module.exports = router;
