
const express = require("express");
const router = express.Router();
const { register, login, logout } = require("../controllers/authController");

router.post("/register", register);
router.post("/register/student", (req, res, next) => {
    req.body = req.body || {};
    req.body.role = "student";
    register(req, res, next);
});
router.post("/register/staff", (req, res, next) => {
    req.body = req.body || {};
    req.body.role = "staff";
    register(req, res, next);
});
router.post("/login", login);
router.post("/student/login", (req, res, next) => {
    req.body = req.body || {};
    req.body.role = "student";
    login(req, res, next);
});
router.post("/staff/login", (req, res, next) => {
    req.body = req.body || {};
    req.body.role = "staff";
    login(req, res, next);
});
router.post("/admin/login", (req, res, next) => {
    req.body = req.body || {};
    req.body.role = "admin";
    login(req, res, next);
});
router.post("/logout", logout);

module.exports = router;
