
const express = require("express");
const router = express.Router();

const {
    createToken,
    getMyTokens,
    getAllTokens,
    updateTokenStatus,
    cancelToken,
    getTokenById
} = require("../controllers/tokenController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.post("/", protect, authorize("student", "staff"), createToken);
router.get("/my", protect, authorize("student", "staff"), getMyTokens);
router.get("/history", protect, authorize("student", "staff"), getMyTokens);
router.get("/", protect, authorize("admin", "staff"), getAllTokens);
router.get("/:id", protect, authorize("student", "staff", "admin"), getTokenById);
router.patch("/:id/status", protect, authorize("admin", "staff"), updateTokenStatus);
router.patch("/:id/cancel", protect, authorize("student", "staff", "admin"), cancelToken);

module.exports = router;
