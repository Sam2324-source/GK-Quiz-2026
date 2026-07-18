const express = require("express");
const router = express.Router();
const { getMyResult, getAllResults } = require("../controllers/resultController");
const { authMiddleware, adminAuth } = require("../middleware/auth");

router.get("/my", authMiddleware, getMyResult);
router.get("/all", adminAuth, getAllResults);

module.exports = router;
