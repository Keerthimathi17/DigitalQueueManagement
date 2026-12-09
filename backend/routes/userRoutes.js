const express = require("express");
const {
    register,
    login,
    getProfile,
    logout,
    updateProfile,
    changePassword
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/profile", protect, getProfile);
router.patch("/profile", protect, updateProfile);
router.patch("/password", protect, changePassword);
router.post("/logout", logout);

module.exports = router;
