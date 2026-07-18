const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { shuffleArray } = require("../utils/helpers");

const getQuizConfig = async (req, res) => {
  try {
    const config = await prisma.quizConfig.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });

    if (!config) {
      return res.status(404).json({ success: false, message: "No active quiz configuration found" });
    }

    res.json({ success: true, data: config });
  } catch (error) {
    console.error("Get quiz config error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const startQuiz = async (req, res) => {
  try {
    const studentId = req.student.id;

    const config = await prisma.quizConfig.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });

    if (!config) {
      return res.status(404).json({ success: false, message: "No active quiz found" });
    }

    const now = new Date();
    const start = new Date(config.startTime);
    const end = new Date(config.endTime);

    if (now < start) {
      return res.status(400).json({
        success: false,
        message: `Quiz has not started yet. It begins at ${start.toLocaleString()}`,
      });
    }

    if (now > end) {
      return res.status(400).json({ success: false, message: "Quiz has ended" });
    }

    const existingAttempt = await prisma.quizAttempt.findFirst({
      where: {
        studentId,
        isCompleted: true,
      },
    });

    if (existingAttempt) {
      return res.status(400).json({
        success: false,
        message: "You have already completed this quiz",
        data: { attemptId: existingAttempt.id },
      });
    }

    const inProgressAttempt = await prisma.quizAttempt.findFirst({
      where: {
        studentId,
        isCompleted: false,
      },
    });

    if (inProgressAttempt) {
      return res.json({
        success: true,
        message: "Resuming your quiz",
        data: { attemptId: inProgressAttempt.id },
      });
    }

    const attempt = await prisma.quizAttempt.create({
      data: {
        studentId,
        startTime: now,
        totalQuestions: 50,
      },
    });

    const questions = await prisma.question.findMany({
      select: { id: true },
    });

    const shuffledQuestions = shuffleArray(questions).slice(0, 50);

    res.status(201).json({
      success: true,
      message: "Quiz started successfully",
      data: {
        attemptId: attempt.id,
        questionIds: shuffledQuestions.map((q) => q.id),
        startTime: attempt.startTime,
      },
    });
  } catch (error) {
    console.error("Start quiz error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getQuestions = async (req, res) => {
  try {
    const studentId = req.student.id;
    const { attemptId } = req.params;

    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        id: parseInt(attemptId),
        studentId,
      },
    });

    if (!attempt) {
      return res.status(404).json({ success: false, message: "Quiz attempt not found" });
    }

    const questions = await prisma.question.findMany({
      select: {
        id: true,
        questionText: true,
        optionA: true,
        optionB: true,
        optionC: true,
        optionD: true,
        correctAnswer: true,
        difficulty: true,
        topic: true,
      },
    });

    const shuffled = shuffleArray(questions);

    const answers = await prisma.answer.findMany({
      where: { attemptId: attempt.id },
      select: {
        questionId: true,
        selectedAnswer: true,
      },
    });

    const answerMap = {};
    answers.forEach((a) => {
      answerMap[a.questionId] = a.selectedAnswer;
    });

    const questionsWithAnswers = shuffled.map((q) => ({
      ...q,
      selectedAnswer: answerMap[q.id] || null,
    }));

    res.json({
      success: true,
      data: {
        questions: questionsWithAnswers,
        attempt: {
          id: attempt.id,
          startTime: attempt.startTime,
          isCompleted: attempt.isCompleted,
          answeredQuestions: attempt.answeredQuestions,
        },
      },
    });
  } catch (error) {
    console.error("Get questions error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const saveAnswer = async (req, res) => {
  try {
    const studentId = req.student.id;
    const { attemptId, questionId, selectedAnswer } = req.body;

    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        id: parseInt(attemptId),
        studentId,
        isCompleted: false,
      },
    });

    if (!attempt) {
      return res.status(404).json({ success: false, message: "Active quiz attempt not found" });
    }

    const question = await prisma.question.findUnique({
      where: { id: parseInt(questionId) },
    });

    if (!question) {
      return res.status(404).json({ success: false, message: "Question not found" });
    }

    const isCorrect = question.correctAnswer === selectedAnswer;

    const existingAnswer = await prisma.answer.findFirst({
      where: {
        attemptId: attempt.id,
        questionId: parseInt(questionId),
      },
    });

    let answer;
    if (existingAnswer) {
      const wasCorrect = existingAnswer.isCorrect;
      answer = await prisma.answer.update({
        where: { id: existingAnswer.id },
        data: { selectedAnswer, isCorrect },
      });

      if (!wasCorrect && isCorrect) {
        await prisma.quizAttempt.update({
          where: { id: attempt.id },
          data: { score: { increment: 1 } },
        });
      } else if (wasCorrect && !isCorrect) {
        await prisma.quizAttempt.update({
          where: { id: attempt.id },
          data: { score: { decrement: 1 } },
        });
      }
    } else {
      answer = await prisma.answer.create({
        data: {
          attemptId: attempt.id,
          questionId: parseInt(questionId),
          selectedAnswer,
          isCorrect,
        },
      });

      await prisma.quizAttempt.update({
        where: { id: attempt.id },
        data: {
          score: isCorrect ? { increment: 1 } : undefined,
          answeredQuestions: { increment: 1 },
        },
      });
    }

    res.json({
      success: true,
      message: "Answer saved",
      data: {
        answerId: answer.id,
        isCorrect,
        selectedAnswer,
      },
    });
  } catch (error) {
    console.error("Save answer error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const submitQuiz = async (req, res) => {
  try {
    const studentId = req.student.id;
    const { attemptId } = req.body;

    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        id: parseInt(attemptId),
        studentId,
      },
      include: { answers: true },
    });

    if (!attempt) {
      return res.status(404).json({ success: false, message: "Quiz attempt not found" });
    }

    if (attempt.isCompleted) {
      return res.status(400).json({ success: false, message: "Quiz already submitted" });
    }

    const endTime = new Date();
    const timeTaken = Math.floor((endTime - new Date(attempt.startTime)) / 1000);
    const score = attempt.answers.filter((a) => a.isCorrect).length;
    const percentage = (score / attempt.totalQuestions) * 100;

    const updatedAttempt = await prisma.quizAttempt.update({
      where: { id: attempt.id },
      data: {
        endTime,
        score,
        percentage: Math.round(percentage * 100) / 100,
        isCompleted: true,
        timeTaken,
      },
    });

    const certificate = await prisma.certificate.create({
      data: {
        studentId,
        attemptId: attempt.id,
        score,
        percentage: Math.round(percentage * 100) / 100,
      },
    });

    res.json({
      success: true,
      message: "Quiz submitted successfully",
      data: {
        score,
        percentage: Math.round(percentage * 100) / 100,
        totalQuestions: attempt.totalQuestions,
        timeTaken,
        certificateId: certificate.certificateId,
      },
    });
  } catch (error) {
    console.error("Submit quiz error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = { getQuizConfig, startQuiz, getQuestions, saveAnswer, submitQuiz };
