const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const getMyResult = async (req, res) => {
  try {
    const studentId = req.student.id;

    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        studentId,
        isCompleted: true,
      },
      orderBy: { createdAt: "desc" },
      include: {
        answers: {
          include: {
            question: {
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
            },
          },
        },
        certificate: true,
      },
    });

    if (!attempt) {
      return res.status(404).json({ success: false, message: "No completed quiz attempt found" });
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { fullName: true, grade: true, schoolName: true, email: true, mobile: true },
    });

    const answers = attempt.answers.map((a) => ({
      questionId: a.question.id,
      questionText: a.question.questionText,
      optionA: a.question.optionA,
      optionB: a.question.optionB,
      optionC: a.question.optionC,
      optionD: a.question.optionD,
      correctAnswer: a.question.correctAnswer,
      selectedAnswer: a.selectedAnswer,
      isCorrect: a.isCorrect,
      difficulty: a.question.difficulty,
      topic: a.question.topic,
    }));

    res.json({
      success: true,
      data: {
        student,
        attempt: {
          id: attempt.id,
          score: attempt.score,
          percentage: attempt.percentage,
          totalQuestions: attempt.totalQuestions,
          answeredQuestions: attempt.answeredQuestions,
          timeTaken: attempt.timeTaken,
          startTime: attempt.startTime,
          endTime: attempt.endTime,
          isCompleted: attempt.isCompleted,
        },
        answers,
        certificate: attempt.certificate,
      },
    });
  } catch (error) {
    console.error("Get my result error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getAllResults = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = "", grade, sortBy = "score", sortOrder = "desc" } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      isCompleted: true,
    };

    if (grade) {
      where.student = { grade: parseInt(grade) };
    }

    if (search) {
      where.OR = [
        { student: { fullName: { contains: search, mode: "insensitive" } } },
        { student: { schoolName: { contains: search, mode: "insensitive" } } },
        { student: { email: { contains: search, mode: "insensitive" } } },
        { student: { mobile: { contains: search } } },
      ];
    }

    const validSortFields = ["score", "percentage", "timeTaken", "createdAt"];
    const orderByField = validSortFields.includes(sortBy) ? sortBy : "score";
    const orderByDirection = sortOrder === "asc" ? "asc" : "desc";

    const [results, total] = await Promise.all([
      prisma.quizAttempt.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { [orderByField]: orderByDirection },
        include: {
          student: {
            select: {
              id: true,
              fullName: true,
              grade: true,
              schoolName: true,
              email: true,
              mobile: true,
            },
          },
          certificate: {
            select: { certificateId: true },
          },
        },
      }),
      prisma.quizAttempt.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        results,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get all results error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = { getMyResult, getAllResults };
