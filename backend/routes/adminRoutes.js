
const express = require("express");
const router = express.Router();

const {
    getDashboard,
    getUsersByRole,
    updateUser,
    deleteUser,
    createUser
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/dashboard", protect, authorize("admin"), getDashboard);
router.get("/students", protect, authorize("admin"), getUsersByRole("student"));
router.get("/staff", protect, authorize("admin"), getUsersByRole("staff"));
router.post("/students", protect, authorize("admin"), createUser("student"));
router.post("/staff", protect, authorize("admin"), createUser("staff"));
router.patch("/users/:id", protect, authorize("admin"), updateUser);
router.delete("/users/:id", protect, authorize("admin"), deleteUser);

module.exports = router;
