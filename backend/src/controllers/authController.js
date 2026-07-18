const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

const register = async (req, res) => {
  try {
    const { fullName, grade, schoolName, email, mobile, password, termsAccepted } = req.body;

    const existingEmail = await prisma.student.findUnique({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const existingMobile = await prisma.student.findUnique({ where: { mobile } });
    if (existingMobile) {
      return res.status(400).json({ success: false, message: "Mobile number already registered" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const student = await prisma.student.create({
      data: {
        fullName,
        grade: parseInt(grade),
        schoolName,
        email,
        mobile,
        password: hashedPassword,
        termsAccepted: termsAccepted === true || termsAccepted === "true",
      },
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

    const token = generateToken({ id: student.id, email: student.email, role: "student" });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: { student, token },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ success: false, message: "Server error during registration" });
  }
};

const login = async (req, res) => {
  try {
    const { credential, password } = req.body;

    const student = await prisma.student.findFirst({
      where: {
        OR: [{ email: credential }, { mobile: credential }],
      },
    });

    if (!student) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, student.password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken({ id: student.id, email: student.email, role: "student" });

    const { password: _, ...studentData } = student;

    res.json({
      success: true,
      message: "Login successful",
      data: { student: studentData, token },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, message: "Server error during login" });
  }
};

module.exports = { register, login };
