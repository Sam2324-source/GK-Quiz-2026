const express = require("express");
const router = express.Router();
const { generateCertificate } = require("../controllers/certificateController");
const { authMiddleware } = require("../middleware/auth");

router.get("/generate/:attemptId", authMiddleware, generateCertificate);

module.exports = router;
