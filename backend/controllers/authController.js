
const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRE || "1d"
        }
    );
};

// Register Patient
const register = async (req, res) => {
    try {
        const { name, email, password, phone, language } = req.body;

        // Validate required fields
        if (![name, email, password, phone].every(
            value => typeof value === "string" && value.trim()
        )) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters and at most 72 bytes"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            });
        }

        // Check existing user
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Create new patient account
        const user = await User.create({
            name,
            email: normalizedEmail,
            password,
            phone,
            language: language || "en",
            role: "patient"
        });

        res.status(201).json({
            success: true,
            message: "Registration successful",
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Invalid registration details"
            });
        }

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};

// Login User
const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (!["patient", "doctor", "admin"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Select a valid login role."
            });
        }

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid email and password"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (
            !user ||
            !(await user.comparePassword(password))
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive"
            });
        }

        if (user.role !== role) {
            return res.status(403).json({
                success: false,
                message: "Account does not match the selected portal."
            });
        }

        res.status(200).json({
            success: true,
            message: "Login successful",
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};

module.exports = { register, login };
