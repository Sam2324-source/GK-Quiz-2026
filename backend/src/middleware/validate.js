const { body, validationResult } = require("express-validator");

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((err) => ({ field: err.path, message: err.msg })),
    });
  }
  next();
};

const registerValidation = [
  body("fullName")
    .trim()
    .notEmpty().withMessage("Full name is required")
    .isLength({ min: 2 }).withMessage("Full name must be at least 2 characters"),
  body("grade")
    .notEmpty().withMessage("Grade is required")
    .isInt({ min: 8, max: 12 }).withMessage("Grade must be between 8 and 12"),
  body("schoolName")
    .trim()
    .notEmpty().withMessage("School name is required"),
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Please provide a valid email"),
  body("mobile")
    .trim()
    .notEmpty().withMessage("Mobile number is required")
    .matches(/^[6-9]\d{9}$/).withMessage("Please provide a valid 10-digit Indian mobile number"),
  body("password")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("confirmPassword")
    .notEmpty().withMessage("Confirm password is required")
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),
  body("termsAccepted")
    .custom((value) => {
      if (value !== true && value !== "true") {
        throw new Error("You must accept the terms and conditions");
      }
      return true;
    }),
  handleValidationErrors,
];

const loginValidation = [
  body("credential")
    .trim()
    .notEmpty().withMessage("Email or mobile number is required"),
  body("password")
    .notEmpty().withMessage("Password is required"),
  handleValidationErrors,
];

const questionValidation = [
  body("questionText")
    .trim()
    .notEmpty().withMessage("Question text is required"),
  body("optionA")
    .trim()
    .notEmpty().withMessage("Option A is required"),
  body("optionB")
    .trim()
    .notEmpty().withMessage("Option B is required"),
  body("optionC")
    .trim()
    .notEmpty().withMessage("Option C is required"),
  body("optionD")
    .trim()
    .notEmpty().withMessage("Option D is required"),
  body("correctAnswer")
    .notEmpty().withMessage("Correct answer is required")
    .isIn(["A", "B", "C", "D"]).withMessage("Correct answer must be A, B, C, or D"),
  body("difficulty")
    .notEmpty().withMessage("Difficulty is required")
    .isIn(["EASY", "MEDIUM", "HARD"]).withMessage("Difficulty must be EASY, MEDIUM, or HARD"),
  body("topic")
    .notEmpty().withMessage("Topic is required")
    .isIn([
      "INDIAN_HISTORY", "WORLD_HISTORY", "INDIAN_GEOGRAPHY", "WORLD_GEOGRAPHY",
      "SCIENCE", "SPACE", "COMPUTERS", "ARTIFICIAL_INTELLIGENCE", "ENVIRONMENT",
      "CONSTITUTION", "ECONOMY", "LITERATURE", "SPORTS",
      "INTERNATIONAL_ORGANIZATIONS", "FAMOUS_PERSONALITIES", "CURRENT_AFFAIRS",
    ]).withMessage("Invalid topic"),
  handleValidationErrors,
];

module.exports = { registerValidation, loginValidation, questionValidation };
