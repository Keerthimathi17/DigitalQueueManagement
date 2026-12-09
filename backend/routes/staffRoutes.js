
const express = require("express");
const router = express.Router();

const { getStaff } = require("../controllers/staffController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/", protect, authorize("admin"), getStaff);

module.exports = router;
