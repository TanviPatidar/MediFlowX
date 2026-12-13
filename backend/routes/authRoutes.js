
const express = require("express");

const {
    register,
    login
} = require("../controllers/authController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public Routes
router.post("/register", register);
router.post("/login", login);

// Protected Profile Route
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
});

// Patient Access
router.get(
    "/patient",
    protect,
    authorize("patient"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to Patient Dashboard"
        });
    }
);

// Doctor Access
router.get(
    "/doctor",
    protect,
    authorize("doctor"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to Doctor Dashboard"
        });
    }
);

// Admin Access
router.get(
    "/admin",
    protect,
    authorize("admin"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to Admin Dashboard"
        });
    }
);

module.exports = router;
