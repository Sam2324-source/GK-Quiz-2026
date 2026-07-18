const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { register, login } = require("../controllers/authController");
const { registerValidation, loginValidation } = require("../middleware/validate");
const { authMiddleware } = require("../middleware/auth");

router.post("/register", registerValidation, register);
router.post("/login", loginValidation, login);

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const student = await prisma.student.findUnique({
      where: { id: req.student.id },
      select: {
        id: true,
        fullName: true,
        grade: true,
        schoolName: true,
        email: true,
        mobile: true,
        createdAt: true,
      },
    });
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
