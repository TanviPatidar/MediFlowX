import {useLanguage} from "../utils/language";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HeartPulse, Eye, EyeOff } from "lucide-react";
import api from "../services/api.js";

function Register() {
 const {t,language,setLanguage}=useLanguage();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        language: "en"
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            await api.post("/auth/register", formData);

            navigate("/login", {
                state: {
                    message: "Registration successful! Please login."
                }
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const inputStyle =
        "w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

    return (
        <div className="min-h-screen bg-teal-50 flex items-center justify-center px-4 py-10">

            <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8"><div className="flex justify-end mb-3"><select aria-label="Language" value={language} onChange={e=>setLanguage(e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option></select></div>

                <Link to="/" className="flex items-center justify-center gap-2">
                    <HeartPulse size={36} className="text-teal-600" />

                    <h1 className="text-3xl font-bold">
                        Medi<span className="text-teal-600">FlowX</span>
                    </h1>
                </Link>

                <h2 className="text-2xl font-bold text-center mt-6">
                    {t("Create Your Account")}
                </h2>

                <p className="text-slate-500 text-center mt-2 mb-6">
                    {t("Start your smarter healthcare journey.")}
                </p>

                {error && (
                    <div role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
                        {t(error)}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label htmlFor="name">{t("Full Name")}</label>
                        <input
                            id="name"
                            type="text"
                            name="name"
                            placeholder={t("Enter your full name")}
                            value={formData.name}
                            onChange={handleChange}
                            className={inputStyle}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="email">{t("Email Address")}</label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            placeholder={t("Enter your email")}
                            value={formData.email}
                            onChange={handleChange}
                            className={inputStyle}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="phone">{t("Phone Number")}</label>
                        <input
                            id="phone"
                            type="tel"
                            name="phone"
                            placeholder={t("Enter 10-digit phone number")}
                            value={formData.phone}
                            onChange={handleChange}
                            pattern="[0-9]{10}"
                            maxLength={10}
                            className={inputStyle}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="password">{t("Password")}</label>

                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder={t("Minimum 8 characters")}
                                value={formData.password}
                                onChange={handleChange}
                                minLength={8}
                                className={`${inputStyle} pr-12`}
                                required
                            />

                            <button
                                type="button"
                                aria-label={showPassword ? t("Hide password") : t("Show password")}
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-3.5 text-slate-500"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="language">{t("Preferred Language")}</label>

                        <select
                            id="language"
                            name="language"
                            value={formData.language}
                            onChange={handleChange}
                            className={inputStyle}
                        >
                            <option value="en">English</option>
                            <option value="hi">Hindi</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-teal-600 text-white py-3 rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50"
                    >
                        {loading ? t("Creating Account...") : t("Create Account")}
                    </button>

                </form>

                <p className="text-center text-slate-500 mt-6">
                    {t("Already have an account?")}{" "}
                    <Link to="/login" className="text-teal-600 font-semibold">
                        {t("Login")}
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Register;