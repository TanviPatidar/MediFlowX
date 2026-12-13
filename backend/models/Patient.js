
const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        dateOfBirth: {
            type: Date,
            validate: {
                validator: function (value) {
                    return value <= new Date();
                },
                message: "Date of birth cannot be in the future"
            }
        },

        gender: {
            type: String,
            enum: ["male", "female", "other"]
        },

        bloodGroup: {
            type: String,
            enum: [
                "A+", "A-",
                "B+", "B-",
                "AB+", "AB-",
                "O+", "O-",
                "unknown"
            ],
            default: "unknown"
        },

        address: {
            type: String,
            trim: true
        },

        emergencyContact: {
            name: {
                type: String,
                trim: true
            },

            phone: {
                type: String,
                match: /^[0-9]{10}$/
            }
        },

        allergies: {
            type: [String],
            default: []
        },

        chronicConditions: {
            type: [String],
            default: []
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Patient", patientSchema);
