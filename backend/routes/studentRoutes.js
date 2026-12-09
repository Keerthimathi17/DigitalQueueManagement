
const express = require("express");
const router = express.Router();

const { getStudents } = require("../controllers/studentController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/", protect, authorize("admin"), getStudents);

module.exports = router;
