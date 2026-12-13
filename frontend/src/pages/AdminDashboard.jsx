import ManagementModule from "../components/ManagementModule";
import Insights from "../components/Insights";
import {useLanguage} from "../utils/language";
import PaymentsModule from "../components/PaymentsModule";
import useDashboardData from "../components/useDashboardData";
import QueueModule from "../components/QueueModule";
import HospitalModule from "../components/HospitalModule";
import { useState } from "react";

import {
    Users,
    Stethoscope,
    CalendarCheck,
    IndianRupee
} from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayout";

function AdminDashboard() {
 const {t}=useLanguage();

    const [activePage, setActivePage] = useState("Dashboard");
    const {data,error}=useDashboardData("admin",activePage);

    const stats = [
        ["Total Patients", Users, data?.patients],
        ["Total Doctors", Stethoscope, data?.doctors],
        ["Appointments", CalendarCheck, data?.appointments],
        ["Demo Revenue", IndianRupee, data ? `₹${data.revenue}` : null]
    ];

    if (["Manage Doctors", "Appointments"].includes(activePage)) return <DashboardLayout role="admin" activePage={activePage} setActivePage={setActivePage}><HospitalModule key={activePage} page={activePage} role="admin" /></DashboardLayout>;

    if (activePage === "OPD Queue") return <DashboardLayout role="admin" activePage={activePage} setActivePage={setActivePage}><QueueModule role="admin" /></DashboardLayout>;

    if (activePage === "Payments") return <DashboardLayout role="admin" activePage={activePage} setActivePage={setActivePage}><PaymentsModule role="admin" /></DashboardLayout>;

    if (["Manage Patients", "Settings"].includes(activePage)) return <DashboardLayout role="admin" activePage={activePage} setActivePage={setActivePage}><ManagementModule key={activePage} page={activePage} role="admin" /></DashboardLayout>;

    return (
        <DashboardLayout
            role="admin"
            activePage={activePage}
            setActivePage={setActivePage}
        >

            <h1 className="text-3xl font-bold">
                {activePage === "Dashboard"
                    ? t("Admin Dashboard")
                    : t(activePage)}
            </h1>

            {activePage === "Dashboard" ? (

                <>

                    <p className="text-slate-500 mt-2">
                        {t("Manage hospital operations and OPD services.")}
                    </p>

                    {error && <p role="alert" className="text-red-700">{t(error)}</p>}
                    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-8">

                        {stats.map(([title, Icon, value]) => (

                            <div
                                key={title}
                                className="bg-white border border-slate-200 rounded-2xl p-6"
                            >

                                <Icon
                                    size={30}
                                    className="text-teal-600"
                                />

                                <p className="text-slate-500 mt-4">{t(title)}</p>

                                <h2 className="text-3xl font-bold mt-2">
                                    {value ?? "—"}
                                </h2>

                            </div>

                        ))}

                    </div>

                    <Insights />
                    <div className="grid md:grid-cols-2 gap-6 mt-8">

                        <div className="bg-white border border-slate-200 rounded-2xl p-6">

                            <h2 className="text-xl font-bold">
                                {t("Doctor Management")}
                            </h2>

                            <p className="text-slate-500 mt-3">
                                {t("Add doctors and manage their schedules.")}
                            </p>

                            <button
                                onClick={() => setActivePage("Manage Doctors")}
                                className="mt-5 bg-teal-600 text-white px-5 py-3 rounded-lg"
                            >
                                {t("Manage Doctors")}
                            </button>

                        </div>

                        <div className="bg-white border border-slate-200 rounded-2xl p-6">

                            <h2 className="text-xl font-bold">
                                {t("OPD Management")}
                            </h2>

                            <p className="text-slate-500 mt-3">
                                {t("Monitor hospital queues and appointments.")}
                            </p>

                            <button
                                onClick={() => setActivePage("OPD Queue")}
                                className="mt-5 bg-teal-600 text-white px-5 py-3 rounded-lg"
                            >
                                {t("Manage Queue")}
                            </button>

                        </div>

                    </div>

                </>

            ) : (

                <div className="bg-white border border-slate-200 rounded-2xl p-8 mt-6">

                    <p className="text-slate-500">
                        {t("This module will be connected shortly.")}
                    </p>

                </div>

            )}

        </DashboardLayout>
    );
}

export default AdminDashboard;