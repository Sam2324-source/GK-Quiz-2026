const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const XLSX = require("xlsx");

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      let admin = await prisma.admin.findUnique({ where: { email } });
      if (!admin) {
        const bcrypt = require("bcryptjs");
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        admin = await prisma.admin.create({
          data: { email, password: hashedPassword },
        });
      }

      const token = generateToken({ id: admin.id, email: admin.email, role: "admin" });
      return res.json({
        success: true,
        message: "Admin login successful",
        data: { admin: { id: admin.id, email: admin.email }, token },
      });
    }

    if (email === process.env.ADMIN_EMAIL) {
      const admin = await prisma.admin.findUnique({ where: { email } });
      if (admin) {
        const bcrypt = require("bcryptjs");
        const isPasswordValid = await bcrypt.compare(password, admin.password);
        if (isPasswordValid) {
          const token = generateToken({ id: admin.id, email: admin.email, role: "admin" });
          return res.json({
            success: true,
            message: "Admin login successful",
            data: { admin: { id: admin.id, email: admin.email }, token },
          });
        }
      }
    }

    return res.status(401).json({ success: false, message: "Invalid admin credentials" });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalRegistrations,
      totalParticipants,
      highestScore,
      averageResult,
      gradeWise,
      totalQuestions,
    ] = await Promise.all([
      prisma.student.count(),
      prisma.quizAttempt.count({ where: { isCompleted: true } }),
      prisma.quizAttempt.findFirst({
        where: { isCompleted: true },
        orderBy: { score: "desc" },
        select: { score: true, student: { select: { fullName: true, grade: true } } },
      }),
      prisma.quizAttempt.aggregate({
        where: { isCompleted: true },
        _avg: { percentage: true, score: true },
      }),
      prisma.student.groupBy({
        by: ["grade"],
        _count: { id: true },
        orderBy: { grade: "asc" },
      }),
      prisma.question.count(),
    ]);

    const avgScore = averageResult._avg?.score || 0;
    const avgPercentage = averageResult._avg?.percentage || 0;

    const gradeWiseCounts = {};
    gradeWise.forEach((g) => {
      gradeWiseCounts[`Grade ${g.grade}`] = g._count.id;
    });

    res.json({
      success: true,
      data: {
        totalRegistrations,
        totalParticipants,
        highestScore: highestScore
          ? { score: highestScore.score, student: highestScore.student }
          : null,
        averageScore: Math.round(avgScore * 100) / 100,
        averagePercentage: Math.round(avgPercentage * 100) / 100,
        gradeWiseCounts,
        totalQuestions,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getStudents = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = "" } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = search
      ? {
          OR: [
            { fullName: { contains: search, mode: "insensitive" } },
            { schoolName: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
            { mobile: { contains: search } },
            ...(isNaN(search) ? [] : [{ grade: parseInt(search) }]),
          ],
        }
      : {};

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          fullName: true,
          grade: true,
          schoolName: true,
          email: true,
          mobile: true,
          createdAt: true,
          _count: { select: { attempts: true } },
        },
      }),
      prisma.student.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        students,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getQuestions = async (req, res) => {
  try {
    const { page = 1, limit = 20, difficulty, topic } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (difficulty) where.difficulty = difficulty;
    if (topic) where.topic = topic;

    const [questions, total] = await Promise.all([
      prisma.question.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { id: "asc" },
      }),
      prisma.question.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        questions,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get questions error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const createQuestion = async (req, res) => {
  try {
    const { questionText, optionA, optionB, optionC, optionD, correctAnswer, difficulty, topic } = req.body;

    const question = await prisma.question.create({
      data: { questionText, optionA, optionB, optionC, optionD, correctAnswer, difficulty, topic },
    });

    res.status(201).json({ success: true, message: "Question created", data: question });
  } catch (error) {
    console.error("Create question error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const { questionText, optionA, optionB, optionC, optionD, correctAnswer, difficulty, topic } = req.body;

    const existing = await prisma.question.findUnique({ where: { id: parseInt(id) } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Question not found" });
    }

    const question = await prisma.question.update({
      where: { id: parseInt(id) },
      data: { questionText, optionA, optionB, optionC, optionD, correctAnswer, difficulty, topic },
    });

    res.json({ success: true, message: "Question updated", data: question });
  } catch (error) {
    console.error("Update question error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await prisma.question.findUnique({ where: { id: parseInt(id) } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Question not found" });
    }

    await prisma.question.delete({ where: { id: parseInt(id) } });

    res.json({ success: true, message: "Question deleted" });
  } catch (error) {
    console.error("Delete question error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const bulkImportQuestions = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet);

    if (data.length === 0) {
      return res.status(400).json({ success: false, message: "No data found in file" });
    }

    const validTopics = [
      "INDIAN_HISTORY", "WORLD_HISTORY", "INDIAN_GEOGRAPHY", "WORLD_GEOGRAPHY",
      "SCIENCE", "SPACE", "COMPUTERS", "ARTIFICIAL_INTELLIGENCE", "ENVIRONMENT",
      "CONSTITUTION", "ECONOMY", "LITERATURE", "SPORTS",
      "INTERNATIONAL_ORGANIZATIONS", "FAMOUS_PERSONALITIES", "CURRENT_AFFAIRS",
    ];
    const validDifficulties = ["EASY", "MEDIUM", "HARD"];

    const questions = [];
    const errors = [];

    data.forEach((row, index) => {
      const q = {
        questionText: row.questionText || row.question || row.Question,
        optionA: row.optionA || row.option_a || row.A,
        optionB: row.optionB || row.option_b || row.B,
        optionC: row.optionC || row.option_c || row.C,
        optionD: row.optionD || row.option_d || row.D,
        correctAnswer: row.correctAnswer || row.correct_answer || row.Answer,
        difficulty: (row.difficulty || row.Difficulty || "MEDIUM").toUpperCase(),
        topic: (row.topic || row.Topic || "SCIENCE").toUpperCase(),
      };

      if (!q.questionText || !q.optionA || !q.optionB || !q.optionC || !q.optionD || !q.correctAnswer) {
        errors.push(`Row ${index + 2}: Missing required fields`);
        return;
      }

      if (!["A", "B", "C", "D"].includes(q.correctAnswer)) {
        errors.push(`Row ${index + 2}: Invalid correct answer "${q.correctAnswer}"`);
        return;
      }

      if (!validDifficulties.includes(q.difficulty)) {
        q.difficulty = "MEDIUM";
      }

      if (!validTopics.includes(q.topic)) {
        errors.push(`Row ${index + 2}: Invalid topic "${q.topic}"`);
        return;
      }

      questions.push(q);
    });

    let created = 0;
    if (questions.length > 0) {
      const result = await prisma.question.createMany({ data: questions });
      created = result.count;
    }

    res.json({
      success: true,
      message: `Imported ${created} questions successfully`,
      data: { created, errors, totalRows: data.length },
    });
  } catch (error) {
    console.error("Bulk import error:", error);
    res.status(500).json({ success: false, message: "Server error during import" });
  }
};

const configureQuiz = async (req, res) => {
  try {
    const { quizDate, startTime, endTime } = req.body;

    if (!quizDate || !startTime || !endTime) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const config = await prisma.$transaction(async (tx) => {
      await tx.quizConfig.updateMany({ where: {}, data: { isActive: false } });
      return tx.quizConfig.create({
        data: {
          quizDate: new Date(quizDate),
          startTime: new Date(startTime),
          endTime: new Date(endTime),
          isActive: true,
        },
      });
    });

    res.status(201).json({ success: true, message: "Quiz configured successfully", data: config });
  } catch (error) {
    console.error("Configure quiz error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const exportResults = async (req, res) => {
  try {
    const results = await prisma.quizAttempt.findMany({
      where: { isCompleted: true },
      include: {
        student: {
          select: {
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
      orderBy: { score: "desc" },
    });

    const exportData = results.map((r, index) => ({
      "S.No": index + 1,
      "Student Name": r.student.fullName,
      Grade: r.student.grade,
      School: r.student.schoolName,
      Email: r.student.email,
      Mobile: r.student.mobile,
      Score: r.score,
      "Total Questions": r.totalQuestions,
      Percentage: r.percentage,
      "Time Taken (sec)": r.timeTaken,
      "Certificate ID": r.certificate?.certificateId || "N/A",
      "Date": new Date(r.createdAt).toLocaleDateString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Results");

    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    res.setHeader("Content-Disposition", "attachment; filename=gk_quiz_results.xlsx");
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.send(buffer);
  } catch (error) {
    console.error("Export results error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, sortBy = "score", sortOrder = "desc", grade } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      isCompleted: true,
      ...(grade ? { student: { grade: parseInt(grade) } } : {}),
    };

    if (search) {
      where.AND = where.AND || [];
      where.AND.push({
        OR: [
          { student: { fullName: { contains: search, mode: "insensitive" } } },
          { student: { schoolName: { contains: search, mode: "insensitive" } } },
          { student: { email: { contains: search, mode: "insensitive" } } },
          { student: { mobile: { contains: search } } },
        ],
      });
    }

    const validSortFields = { score: "score", percentage: "percentage", timeTaken: "timeTaken", submittedAt: "createdAt" };
    const orderByField = validSortFields[sortBy] || "score";
    const orderDirection = sortOrder === "asc" ? "asc" : "desc";

    const [attempts, total] = await Promise.all([
      prisma.quizAttempt.findMany({
        where,
        include: {
          student: { select: { id: true, fullName: true, grade: true, schoolName: true, email: true, mobile: true } },
          certificate: { select: { certificateId: true } },
        },
        orderBy: { [orderByField]: orderDirection },
        skip,
        take: parseInt(limit),
      }),
      prisma.quizAttempt.count({ where }),
    ]);

    const leaderboard = attempts.map((attempt, index) => ({
      rank: skip + index + 1,
      student: attempt.student,
      score: attempt.score,
      percentage: attempt.percentage,
      timeTaken: attempt.timeTaken,
      submittedAt: attempt.createdAt,
      certificateId: attempt.certificate?.certificateId || null,
    }));

    res.json({
      success: true,
      data: {
        leaderboard,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get leaderboard error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await prisma.student.findUnique({
      where: { id: parseInt(id) },
      include: {
        attempts: { orderBy: { createdAt: "desc" } },
        certificates: true,
      },
    });

    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    let quizStatus = "Not Attempted";
    if (student.attempts.length > 0) {
      quizStatus = student.attempts[0].isCompleted ? "Completed" : "In Progress";
    }

    res.json({
      success: true,
      data: {
        student,
        attempts: student.attempts,
        certificate: student.certificates,
        quizStatus,
      },
    });
  } catch (error) {
    console.error("Get student by id error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await prisma.student.findUnique({
      where: { id: parseInt(id) },
      include: { attempts: { select: { id: true } } },
    });

    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    const attemptIds = student.attempts.map((a) => a.id);

    await prisma.$transaction(async (tx) => {
      await tx.certificate.deleteMany({ where: { studentId: parseInt(id) } });
      if (attemptIds.length > 0) {
        await tx.answer.deleteMany({ where: { attemptId: { in: attemptIds } } });
      }
      await tx.quizAttempt.deleteMany({ where: { studentId: parseInt(id) } });
      await tx.student.delete({ where: { id: parseInt(id) } });
    });

    res.json({ success: true, message: "Student and all related records deleted" });
  } catch (error) {
    console.error("Delete student error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getLeaderboardCSV = async (req, res) => {
  try {
    const results = await prisma.quizAttempt.findMany({
      where: { isCompleted: true },
      include: {
        student: { select: { id: true, fullName: true, grade: true, schoolName: true, email: true, mobile: true } },
        certificate: { select: { certificateId: true } },
      },
      orderBy: [{ score: "desc" }, { percentage: "desc" }, { timeTaken: "asc" }, { createdAt: "asc" }],
    });

    const exportData = results.map((r, index) => ({
      Rank: index + 1,
      "Student Name": r.student.fullName,
      Grade: r.student.grade,
      "School Name": r.student.schoolName,
      Email: r.student.email,
      Mobile: r.student.mobile,
      Score: r.score,
      Percentage: r.percentage,
      "Time Taken (s)": r.timeTaken,
      "Submission Date": new Date(r.createdAt).toLocaleDateString(),
      "Certificate ID": r.certificate?.certificateId || "N/A",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leaderboard");

    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    res.setHeader("Content-Disposition", "attachment; filename=gk_quiz_leaderboard.xlsx");
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.send(buffer);
  } catch (error) {
    console.error("Export leaderboard CSV error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const exportLeaderboardExcel = async (req, res) => {
  try {
    const results = await prisma.quizAttempt.findMany({
      where: { isCompleted: true },
      include: {
        student: { select: { id: true, fullName: true, grade: true, schoolName: true, email: true, mobile: true } },
        certificate: { select: { certificateId: true } },
      },
      orderBy: [{ score: "desc" }, { percentage: "desc" }, { timeTaken: "asc" }, { createdAt: "asc" }],
    });

    const exportData = results.map((r, index) => ({
      Rank: index + 1,
      "Student Name": r.student.fullName,
      Grade: r.student.grade,
      "School Name": r.student.schoolName,
      Email: r.student.email,
      Mobile: r.student.mobile,
      Score: r.score,
      Percentage: r.percentage,
      "Time Taken (s)": r.timeTaken,
      "Submission Date": new Date(r.createdAt).toLocaleDateString(),
      "Certificate ID": r.certificate?.certificateId || "N/A",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leaderboard");

    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    res.setHeader("Content-Disposition", "attachment; filename=gk_quiz_leaderboard.xlsx");
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.send(buffer);
  } catch (error) {
    console.error("Export leaderboard Excel error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  adminLogin,
  getDashboardStats,
  getStudents,
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  bulkImportQuestions,
  configureQuiz,
  exportResults,
  getLeaderboard,
  getStudentById,
  deleteStudent,
  getLeaderboardCSV,
  exportLeaderboardExcel,
};
