const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { adminAuth } = require("../middleware/auth");
const { questionValidation } = require("../middleware/validate");
const {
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
} = require("../controllers/adminController");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, `questions_${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/csv",
      "application/csv",
    ];
    if (allowedTypes.includes(file.mimetype) || file.originalname.match(/\.(xlsx|xls|csv)$/i)) {
      cb(null, true);
    } else {
      cb(new Error("Only Excel (.xlsx, .xls) and CSV files are allowed"));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post("/login", adminLogin);
router.get("/dashboard", adminAuth, getDashboardStats);
router.get("/students", adminAuth, getStudents);
router.get("/questions", adminAuth, getQuestions);
router.post("/questions", adminAuth, questionValidation, createQuestion);
router.put("/questions/:id", adminAuth, questionValidation, updateQuestion);
router.delete("/questions/:id", adminAuth, deleteQuestion);
router.post("/questions/import", adminAuth, upload.single("file"), bulkImportQuestions);
router.post("/quiz/configure", adminAuth, configureQuiz);
router.get("/results/export", adminAuth, exportResults);
router.get("/leaderboard/export/csv", adminAuth, getLeaderboardCSV);
router.get("/leaderboard/export/excel", adminAuth, exportLeaderboardExcel);
router.get("/leaderboard", adminAuth, getLeaderboard);
router.get("/students/:id", adminAuth, getStudentById);
router.delete("/students/:id", adminAuth, deleteStudent);

module.exports = router;
