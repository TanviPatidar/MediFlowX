import {useLanguage} from "../utils/language";
import { useState } from "react";
import { HeartPulse, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";

function Navbar() {
 const {t,language,setLanguage}=useLanguage();
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className="sticky top-0 z-50 bg-white border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

                <Link to="/" className="flex items-center gap-2">
                    <HeartPulse className="text-teal-600" size={32} />

                    <span className="text-2xl font-bold text-slate-900">
                        Medi<span className="text-teal-600">FlowX</span>
                    </span>
                </Link>

                <div className="hidden md:flex items-center gap-8 text-slate-600 font-medium">
                    <Link to="/">{t("Home")}</Link>
                    <a href="/#features">{t("Features")}</a>
                    <a href="/#how-it-works">{t("How It Works")}</a>
                    <a href="/#portals">{t("Portals")}</a>
                </div>

                <div className="hidden md:flex items-center gap-4">
                    <Link to="/login" className="text-teal-600 font-semibold">
                        {t("Login")}
                    </Link>

                    <Link to="/register" className="bg-teal-600 text-white px-5 py-2.5 rounded-lg hover:bg-teal-700">
                        {t("Register")}
                    </Link>
                </div>

                <select aria-label="Language" value={language} onChange={e=>setLanguage(e.target.value)} className="border rounded p-2"><option value="en">English</option><option value="hi">हिन्दी</option></select><button
                    className="md:hidden"
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    {menuOpen ? <X /> : <Menu />}
                </button>
            </div>

            {menuOpen && (
                <div className="md:hidden flex flex-col gap-4 px-6 pb-5">
                    <Link to="/" onClick={() => setMenuOpen(false)}>{t("Home")}</Link>
                    <a href="/#features" onClick={() => setMenuOpen(false)}>{t("Features")}</a>
                    <a href="/#how-it-works" onClick={() => setMenuOpen(false)}>{t("How It Works")}</a>
                    <a href="/#portals" onClick={() => setMenuOpen(false)}>{t("Portals")}</a>
                    <Link to="/login" onClick={() => setMenuOpen(false)}>{t("Login")}</Link>
                    <Link to="/register" onClick={() => setMenuOpen(false)}>{t("Register")}</Link>
                </div>
            )}
        </nav>
    );
}

export default Navbar;