import {useLanguage} from "../utils/language";
import {
    CalendarCheck,
    Clock,
    FileHeart,
    ShieldCheck,
    CreditCard,
    Languages,
    ArrowRight,
    Stethoscope,
    Users,
    Activity,
    LayoutDashboard
} from "lucide-react";

import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const features = [
    {
        icon: CalendarCheck,
        title: "Online Appointment",
        description: "Book appointments with doctors without standing in long queues."
    },
    {
        icon: Clock,
        title: "Live Queue Tracking",
        description: "Track your token number and estimated waiting time."
    },
    {
        icon: FileHeart,
        title: "Digital Health Records",
        description: "Access your medical history and prescriptions in one place."
    },
    {
        icon: ShieldCheck,
        title: "Emergency Priority",
        description: "Support staff-managed priority for emergency patients."
    },
    {
        icon: CreditCard,
        title: "Online Payments",
        description: "Simulate consultation payments without real money."
    },
    {
        icon: Languages,
        title: "Multilingual Support",
        description: "Access healthcare services in Hindi and English."
    }
];

const steps = [
    {
        number: "01",
        title: "Create Account",
        description: "Register yourself on MediFlowX."
    },
    {
        number: "02",
        title: "Book Appointment",
        description: "Select your preferred doctor and schedule."
    },
    {
        number: "03",
        title: "Track Your Token",
        description: "Monitor your queue position and waiting time."
    },
    {
        number: "04",
        title: "Get Consultation",
        description: "Consult your doctor and receive a digital prescription."
    }
];

const portals = [
    {
        icon: Users,
        title: "Patient Portal",
        description: "Book appointments, track queues and access medical records."
    },
    {
        icon: Stethoscope,
        title: "Doctor Portal",
        description: "Manage patients, consultations and prescriptions."
    },
    {
        icon: LayoutDashboard,
        title: "Admin Portal",
        description: "Manage hospital operations, doctors and OPD queues."
    }
];

function Home() {
 const {t,language,setLanguage}=useLanguage();
    return (
        <div className="min-h-screen bg-white">

            <Navbar />

            {/* Hero Section */}
            <section className="bg-gradient-to-br from-teal-100 via-white to-cyan-50">
                <div className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center">

                    <div>
                        <span className="inline-block bg-teal-100 text-teal-700 px-4 py-2 rounded-full text-sm font-medium">
                            {t("Smart Digital Healthcare")}
                        </span>

                        <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 mt-6 leading-tight">
                            {t("Less Waiting.")}<br/><span className="text-teal-600">{t("More Healing.")}</span>
                        </h1>

                        <p className="text-lg text-slate-600 mt-6 leading-relaxed">
                            {t("Experience smarter hospital visits with online appointments, real-time OPD queue tracking and digital health records.")} 
                        </p>

                        <div className="flex flex-wrap gap-4 mt-8">
                            <Link
                                to="/register"
                                className="bg-teal-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-teal-700"
                            >
                                {t("Book Appointment")}
                                <ArrowRight size={20} />
                            </Link>

                            <a
                                href="#features"
                                className="border border-teal-600 text-teal-600 px-6 py-3 rounded-xl hover:bg-teal-50"
                            >
                                {t("Explore Features")}
                            </a>
                        </div>
                    </div>

                    {/* Queue Preview */}
                    <div className="bg-white rounded-3xl p-8 shadow-2xl border border-teal-100">

                        <div className="flex items-center gap-3">
                            <Activity className="text-teal-600" />

                            <h2 className="text-xl font-bold">
                                {t("Live OPD Status")}
                            </h2>
                        </div>

                        <p className="text-sm text-slate-500 mt-2">
                            {t("Sample queue preview")}
                        </p>

                        <div className="bg-teal-50 rounded-2xl p-6 mt-6 text-center">
                            <p className="text-slate-500">
                                {t("Your Token Number")}
                            </p>

                            <h3 className="text-5xl font-bold text-teal-600 mt-2">
                                A-024
                            </h3>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-5">

                            <div className="bg-slate-50 p-4 rounded-xl">
                                <p className="text-sm text-slate-500">
                                    {t("Now Serving")}
                                </p>
                                <h3 className="text-2xl font-bold mt-2">
                                    A-021
                                </h3>
                            </div>

                            <div className="bg-slate-50 p-4 rounded-xl">
                                <p className="text-sm text-slate-500">
                                    {t("Estimated Wait")}
                                </p>
                                <h3 className="text-2xl font-bold text-teal-600 mt-2">
                                    {t("15 min")}
                                </h3>
                            </div>

                        </div>
                    </div>

                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="max-w-7xl mx-auto px-6 py-20 scroll-mt-32">

                <h2 className="text-4xl font-bold text-center">
                    {t("Healthcare Made Simpler")}
                </h2>

                <p className="text-center text-slate-500 mt-4">
                    {t("Everything you need for a better hospital experience.")}
                </p>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">

                    {features.map((feature) => {
                        const Icon = feature.icon;

                        return (
                            <div
                                key={t(feature.title)}
                                className="border border-slate-200 p-7 rounded-2xl hover:shadow-lg transition"
                            >
                                <div className="bg-teal-50 text-teal-600 w-14 h-14 rounded-xl flex items-center justify-center">
                                    <Icon size={28} />
                                </div>

                                <h3 className="text-xl font-semibold mt-5">
                                    {t(feature.title)}
                                </h3>

                                <p className="text-slate-500 mt-3 leading-relaxed">
                                    {t(feature.description)}
                                </p>
                            </div>
                        );
                    })}

                </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="bg-slate-50 py-20 scroll-mt-32">

                <div className="max-w-7xl mx-auto px-6">

                    <h2 className="text-4xl font-bold text-center">
                        {t("How MediFlowX Works")}
                    </h2>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">

                        {steps.map((step) => (
                            <div key={step.number} className="text-center">

                                <div className="w-16 h-16 bg-teal-600 text-white rounded-full flex items-center justify-center mx-auto text-xl font-bold">
                                    {step.number}
                                </div>

                                <h3 className="text-xl font-semibold mt-5">
                                    {t(step.title)}
                                </h3>

                                <p className="text-slate-500 mt-3">
                                    {t(step.description)}
                                </p>

                            </div>
                        ))}

                    </div>
                </div>
            </section>

            {/* User Portals */}
            <section id="portals" className="max-w-7xl mx-auto px-6 py-20 scroll-mt-32">

                <h2 className="text-4xl font-bold text-center">
                    {t("One Platform. Three Portals.")}
                </h2>

                <div className="grid md:grid-cols-3 gap-6 mt-12">

                    {portals.map((portal) => {
                        const Icon = portal.icon;

                        return (
                            <div
                                key={t(portal.title)}
                                className="border border-slate-200 rounded-2xl p-8 text-center"
                            >
                                <Icon size={45} className="text-teal-600 mx-auto" />

                                <h3 className="text-2xl font-bold mt-5">
                                    {t(portal.title)}
                                </h3>

                                <p className="text-slate-500 mt-3">
                                    {t(portal.description)}
                                </p>

                                <Link
                                    to="/login"
                                    className="inline-block mt-6 bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700"
                                >
                                    {t("Access Portal")}
                                </Link>
                            </div>
                        );
                    })}

                </div>
            </section>

            <Footer />

        </div>
    );
}

export default Home;