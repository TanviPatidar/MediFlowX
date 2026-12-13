import AiWait from '../components/AiWait';
import {useLanguage} from "../utils/language";
import PaymentsModule from "../components/PaymentsModule";
import RecordsModule from "../components/RecordsModule";
import useDashboardData from "../components/useDashboardData";
import QueueModule from "../components/QueueModule";
import HospitalModule from "../components/HospitalModule";
import { useState } from "react";

import {
    CalendarCheck,
    Clock,
    Ticket,
    FileHeart,
    Stethoscope,
    ArrowRight
} from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayout";

function PatientDashboard() {
 const {t}=useLanguage();

    const [activePage, setActivePage] = useState("Dashboard");
    const {data,error}=useDashboardData("patient",activePage);

    const user = JSON.parse(
        sessionStorage.getItem("user") || "{}"
    );

    const current=data?.queue.find(a=>a.status==="consulting")||data?.queue.find(a=>a.status==="waiting")||data?.queue.find(a=>a.status==="booked");
    const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
    const upcoming=data?.appointments.filter(a=>a.date>=today&&["booked","waiting","consulting"].includes(a.status));
    const stats = [
        {
            title: "Appointments",
            value: data?.appointments.length ?? "—",
            icon: CalendarCheck
        },
        {
            title: "Estimated Wait",
            value: current?.status==="consulting"?"0 min":current?.wait!=null?`${current.wait} min`:"—",
            icon: Clock
        },
        {
            title: "Current Token",
            value: current?.token ?? "—",
            icon: Ticket
        },
        {
            title: "Health Records",
            value: data?.records.length ?? "—",
            icon: FileHeart
        }
    ];

    if (["My Profile", "Find Doctors", "Appointments"].includes(activePage)) return <DashboardLayout role="patient" activePage={activePage} setActivePage={setActivePage}><HospitalModule key={activePage} page={activePage} role="patient" /></DashboardLayout>;

    if (activePage === "Live Queue") return <DashboardLayout role="patient" activePage={activePage} setActivePage={setActivePage}><QueueModule role="patient" /></DashboardLayout>;

    if (["Health Records","Prescriptions"].includes(activePage)) return <DashboardLayout role="patient" activePage={activePage} setActivePage={setActivePage}><RecordsModule role="patient" /></DashboardLayout>;

    if (activePage === "Payments") return <DashboardLayout role="patient" activePage={activePage} setActivePage={setActivePage}><PaymentsModule role="patient" /></DashboardLayout>;

    return (
        <DashboardLayout
            role="patient"
            activePage={activePage}
            setActivePage={setActivePage}
        >

            {activePage === "Dashboard" ? (

                <>

                    <h1 className="text-3xl font-bold text-slate-900">
                        {t("Welcome")}, {user.name}! 👋
                    </h1>

                    <p className="text-slate-500 mt-2">
                        {t("Manage your healthcare journey in one place.")}
                    </p>

                    <AiWait row={current}/>
                    {error && <p role="alert" className="text-red-700">{t(error)}</p>}
                    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-8">

                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    className="bg-white border border-slate-200 rounded-2xl p-6"
                                >

                                    <div className="bg-teal-50 text-teal-600 w-12 h-12 rounded-xl flex items-center justify-center">
                                        <Icon size={25} />
                                    </div>

                                    <p className="text-slate-500 mt-4">{t(stat.title)}</p>

                                    <h2 className="text-3xl font-bold mt-2">
                                        {stat.value}
                                    </h2>

                                </div>
                            );
                        })}

                    </div>

                    <div className="grid lg:grid-cols-2 gap-6 mt-8">

                        <div className="bg-white border border-slate-200 rounded-2xl p-6">

                            <h2 className="text-xl font-bold">
                                {t("Upcoming Appointments")}
                            </h2>

                            <div className="text-center py-10">

                                <CalendarCheck
                                    size={48}
                                    className="mx-auto text-slate-300"
                                />

                                <p className="text-slate-500 mt-4">
                                    {upcoming ? (upcoming.length ? upcoming.map(a=><span key={a._id} className="block">{a.date} · {a.doctor?.userId?.name} · {t("Token")}  {a.token}</span>) : t("No upcoming appointments")) : t("Loading appointments...")}
                                </p>

                                <button
                                    onClick={() => setActivePage("Find Doctors")}
                                    className="mt-5 bg-teal-600 text-white px-5 py-3 rounded-lg"
                                >
                                    {t("Book Appointment")}
                                </button>

                            </div>

                        </div>

                        <div className="bg-teal-600 text-white rounded-2xl p-8">

                            <Stethoscope size={45} />

                            <h2 className="text-2xl font-bold mt-5">
                                {t("Need a Consultation?")}
                            </h2>

                            <p className="text-teal-100 mt-3">
                                {t("Find doctors and book your OPD appointment.")}
                            </p>

                            <button
                                onClick={() => setActivePage("Find Doctors")}
                                className="mt-6 bg-white text-teal-700 px-5 py-3 rounded-lg flex items-center gap-2 font-semibold"
                            >
                                {t("Find Doctors")}
                                <ArrowRight size={18} />
                            </button>

                        </div>

                    </div>

                </>

            ) : activePage === "My Profile" ? (

                <div className="bg-white rounded-2xl border border-slate-200 p-8">

                    <h1 className="text-2xl font-bold mb-6">
                        {t("My Profile")}
                    </h1>

                    <div className="space-y-5">

                        <div>
                            <p className="text-slate-500">{t("Full Name")}</p>
                            <p className="font-semibold">{user.name}</p>
                        </div>

                        <div>
                            <p className="text-slate-500">{t("Email Address")}</p>
                            <p className="font-semibold">{user.email}</p>
                        </div>

                        <div>
                            <p className="text-slate-500">{t("Account Role")}</p>
                            <p className="font-semibold capitalize">
                                {t(user.role)}
                            </p>
                        </div>

                    </div>

                </div>

            ) : (

                <div className="bg-white rounded-2xl border border-slate-200 p-8">

                    <h1 className="text-2xl font-bold">{t(activePage)}</h1>

                    <p className="text-slate-500 mt-4">
                        {t("This module will be connected shortly.")}
                    </p>

                </div>

            )}

        </DashboardLayout>
    );
}

export default PatientDashboard;