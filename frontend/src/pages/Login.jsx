import {useLanguage} from "../utils/language";
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { HeartPulse, Eye, EyeOff, ArrowLeft, UserRound, Stethoscope, ShieldCheck } from "lucide-react";
import api from "../services/api.js";

function Login() {
 const {t,language,setLanguage}=useLanguage();
    const navigate = useNavigate();
    const location = useLocation();

    const roles = [
        { id: "patient", label: "Patient", icon: UserRound },
        { id: "doctor", label: "Doctor", icon: Stethoscope },
        { id: "admin", label: "Admin", icon: ShieldCheck }
    ];
    const requestedRole = new URLSearchParams(location.search).get("role");
    const initialRole = ["patient", "doctor", "admin"].includes(requestedRole) ? requestedRole : "patient";
    const [role, setRole] = useState(initialRole);
    useEffect(() => { setRole(initialRole); }, [initialRole]);
    const roleLabel = roles.find(item => item.id === role).label;

    const [formData, setFormData] = useState({
        email: "",
        password: ""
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
            const response = await api.post(
                "/auth/login",
                { ...formData, role }
            );

            const { token, user } = response.data;

            if (!token || user?.role !== role) {
                setError("Account does not match the selected portal.");
                return;
            }
            sessionStorage.setItem("token", token);
            sessionStorage.setItem("user", JSON.stringify(user));

            if (user.role === "patient") {
                navigate("/patient/dashboard", { replace: true });
            } else if (user.role === "doctor") {
                navigate("/doctor/dashboard", { replace: true });
            } else if (user.role === "admin") {
                navigate("/admin/dashboard", { replace: true });
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const inputStyle =
        "w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

    return (
        <div className="min-h-screen bg-teal-50 flex items-center justify-center px-4 pt-20 pb-10">
            <Link
                to="/"
                className="absolute top-6 left-6 flex items-center gap-2 text-teal-600 font-medium hover:text-teal-800"
            >
                <ArrowLeft size={20} />
                {t("Back to Home")}
            </Link>
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-lg p-8"><div className="flex justify-end mb-3"><select aria-label="Language" value={language} onChange={e=>setLanguage(e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option></select></div>

                <Link to="/" className="flex items-center justify-center gap-2">
                    <HeartPulse size={36} className="text-teal-600" />

                    <h1 className="text-3xl font-bold">
                        Medi<span className="text-teal-600">FlowX</span>
                    </h1>
                </Link>

                <h2 className="text-2xl font-bold text-center mt-6">
                    {t("Welcome Back")}
                </h2>

                <p className="text-slate-500 text-center mt-2 mb-6">
                    {t("Select your role to continue")}
                </p>

                <div role="group" aria-label={t("Select your role to continue")} className="grid grid-cols-3 gap-2 mb-6">
                    {roles.map(({ id, label, icon: Icon }) => (
                        <button key={id} type="button" disabled={loading} aria-pressed={role === id}
                            onClick={() => { setRole(id); setError(""); setFormData({email: "", password: ""}); setShowPassword(false); }}
                            className={`flex flex-col items-center gap-2 rounded-xl border-2 px-2 py-4 text-sm font-semibold transition ${role === id ? "border-teal-600 bg-teal-50 text-teal-700" : "border-slate-200 text-slate-600 hover:border-teal-300"}`}>
                            <Icon size={26} />{t(label)}
                        </button>
                    ))}
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-4">{t(`${roleLabel} Login`)}</h3>
                {location.state?.message && (
                    <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4">
                        {t(location.state.message)}
                    </div>
                )}

                {error && (
                    <div role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
                        {t(error)}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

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
                        <label htmlFor="password">{t("Password")}</label>

                        <div className="relative">

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder={t("Enter your password")}
                                value={formData.password}
                                onChange={handleChange}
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

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-teal-600 text-white py-3 rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50"
                    >
                        {loading ? t("Logging in...") : t(`Login as ${roleLabel}`)}
                    </button>

                </form>

                {role === "patient" ? <p className="text-center text-slate-500 mt-6">
                    {t("Don't have an account?")}{" "}

                    <Link to="/register" className="text-teal-600 font-semibold">
                        {t("Register")}
                    </Link>
                </p> : <p className="text-center text-slate-500 mt-6 text-sm">{t("Authorized staff access only")}</p>}

            </div>
        </div>
    );
}

export default Login;
