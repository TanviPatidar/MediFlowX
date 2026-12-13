import {useLanguage,hasLanguage} from "../utils/language";
import api from "../services/api";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    HeartPulse,
    LayoutDashboard,
    UserRound,
    Stethoscope,
    CalendarDays,
    Clock,
    FileHeart,
    Pill,
    CreditCard,
    Users,
    Settings,
    House,
    LogOut,
    Menu,
    X
} from "lucide-react";

const menus = {
    patient: [
        ["Dashboard", LayoutDashboard],
        ["My Profile", UserRound],
        ["Find Doctors", Stethoscope],
        ["Appointments", CalendarDays],
        ["Live Queue", Clock],
        ["Health Records", FileHeart],
        ["Prescriptions", Pill],
        ["Payments", CreditCard]
    ],

    doctor: [
        ["Dashboard", LayoutDashboard],
        ["My Profile", UserRound],
        ["Appointments", CalendarDays],
        ["Patient Queue", Clock],
        ["Patients", Users],
        ["Prescriptions", Pill]
    ],

    admin: [
        ["Dashboard", LayoutDashboard],
        ["Manage Doctors", Stethoscope],
        ["Manage Patients", Users],
        ["Appointments", CalendarDays],
        ["OPD Queue", Clock],
        ["Payments", CreditCard],
        ["Settings", Settings]
    ]
};

function DashboardLayout({
    role,
    activePage,
    setActivePage,
    children
}) {
    const navigate = useNavigate();
    const {language,t,setLanguage}=useLanguage();
    useEffect(()=>{let active=true;if(!hasLanguage()) api.get('/auth/profile').then(({data})=>{if(active&&!hasLanguage())setLanguage(data.user?.language||'en')}).catch(()=>{});return ()=>{active=false}},[]);
    useEffect(()=>{document.documentElement.lang=language;return ()=>{document.documentElement.lang='en'}},[language]);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const user = JSON.parse(
        sessionStorage.getItem("user") || "{}"
    );

    const logout = () => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        navigate("/login", { replace: true });
    };

    return (
        <div className="min-h-screen bg-slate-50">

            <header className="sticky top-0 z-40 bg-white border-b border-slate-200 h-18 flex items-center justify-between px-6">

                <div className="flex items-center gap-3">

                    <button
                        className="md:hidden"
                        aria-label={t("Open menu")}
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                    >
                        {sidebarOpen ? <X /> : <Menu />}
                    </button>

                    <Link to="/" className="flex items-center gap-2">

                        <HeartPulse
                            size={32}
                            className="text-teal-600"
                        />

                        <h1 className="text-2xl font-bold">
                            Medi<span className="text-teal-600">FlowX</span>
                        </h1>

                    </Link>
                </div>

                <div className="flex items-center gap-3">
<select aria-label="Language / भाषा" className="border rounded-lg p-2 text-sm" value={language} onChange={e=>setLanguage(e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option></select>
                    <div className="hidden sm:block text-right">
                        <p className="font-semibold">
                            {user.name}
                        </p>

                        <p className="text-sm text-slate-500 capitalize">
                            {t(role)}
                        </p>
                    </div>

                    <div className="bg-teal-100 text-teal-700 p-3 rounded-full">
                        <UserRound size={22} />
                    </div>

                </div>

            </header>

            <div className="flex">

                <aside className={`
                    fixed md:sticky top-18 left-0 z-30
                    w-64 h-[calc(100vh-72px)]
                    bg-white border-r border-slate-200
                    p-4 overflow-y-auto
                    ${sidebarOpen ? "block" : "hidden"}
                    md:block
                `}>

                    <p className="text-xs text-slate-400 uppercase font-semibold px-3 py-4">
                        {t(role)} {t("Portal")}
                    </p>

                    <div className="space-y-2">

                        {menus[role].map(([label, Icon]) => (

                            <button
                                key={label}
                                onClick={() => {
                                    setActivePage(label);
                                    setSidebarOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left ${
                                    activePage === label
                                        ? "bg-teal-100 text-teal-700 font-semibold"
                                        : "text-slate-600 hover:bg-slate-100"
                                }`}
                            >
                                <Icon size={20} />
                                {t(label)}
                            </button>

                        ))}

                    </div>

                    <hr className="my-5 border-slate-200" />

                    <Link
                        to="/"
                        className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-100 rounded-lg"
                    >
                        <House size={20} />
                        {t("Back to Home")}
                    </Link>

                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                        <LogOut size={20} />
                        {t("Logout")}
                    </button>

                </aside>

                <main className="flex-1 min-w-0 p-5 md:p-8">
                    {children}
                </main>

            </div>

        </div>
    );
}

export default DashboardLayout;