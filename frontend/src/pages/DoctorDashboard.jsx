import ManagementModule from "../components/ManagementModule";
import {useLanguage} from "../utils/language";
import RecordsModule from "../components/RecordsModule";
import useDashboardData from "../components/useDashboardData";
import QueueModule from "../components/QueueModule";
import HospitalModule from "../components/HospitalModule";
import { useState } from "react";

import {
    Users,
    CalendarCheck,
    Clock,
    CheckCircle
} from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayout";

function DoctorDashboard() {
 const {t}=useLanguage();

    const [activePage, setActivePage] = useState("Dashboard");
    const {data,error}=useDashboardData("doctor",activePage);

    const user = JSON.parse(
        sessionStorage.getItem("user") || "{}"
    );

    const stats = [
        ["Today's Patients", Users, data?.queue.length],
        ["Appointments", CalendarCheck, data?.appointments.length],
        ["Waiting Patients", Clock, data?.queue.filter(a=>a.status==="waiting").length],
        ["Completed Consultations", CheckCircle, data?.appointments.filter(a=>a.status==="completed").length]
    ];

    if (["Appointments"].includes(activePage)) return <DashboardLayout role="doctor" activePage={activePage} setActivePage={setActivePage}><HospitalModule key={activePage} page={activePage} role="doctor" /></DashboardLayout>;

    if (activePage === "Patient Queue") return <DashboardLayout role="doctor" activePage={activePage} setActivePage={setActivePage}><QueueModule role="doctor" /></DashboardLayout>;

    if (activePage === "Prescriptions") return <DashboardLayout role="doctor" activePage={activePage} setActivePage={setActivePage}><RecordsModule role="doctor" /></DashboardLayout>;

    if (activePage === "Patients") return <DashboardLayout role="doctor" activePage={activePage} setActivePage={setActivePage}><ManagementModule key={activePage} page={activePage} role="doctor" /></DashboardLayout>;

    return (
        <DashboardLayout
            role="doctor"
            activePage={activePage}
            setActivePage={setActivePage}
        >

            <h1 className="text-3xl font-bold">
                {activePage === "Dashboard"
                    ? `${t("Welcome")}, ${user.name}!`
                    : t(activePage)}
            </h1>

            {activePage === "Dashboard" ? (

                <>

                    <p className="text-slate-500 mt-2">
                        {t("Manage your patients and OPD consultations.")}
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

                    <div className="bg-white border border-slate-200 rounded-2xl p-8 mt-8">

                        <h2 className="text-xl font-bold">
                            {t("Today's Patient Queue")}
                        </h2>

                        <p className="text-slate-500 mt-4">
                            {data ? `${data.queue.filter(a=>a.status==="waiting").length} ${t("patients waiting today")}` : t("Loading queue...")}
                        </p>

                        <button
                            onClick={() => setActivePage("Patient Queue")}
                            className="mt-6 bg-teal-600 text-white px-5 py-3 rounded-lg"
                        >
                            {t("View Patient Queue")}
                        </button>

                    </div>

                </>

            ) : activePage === "My Profile" ? (

                <div className="bg-white rounded-xl p-6 mt-6">
                    <p>{t("Name")} : {user.name}</p>
                    <p className="mt-3">{t("Email")} : {user.email}</p>
                    <p className="mt-3">{t("Role")}: {t("Doctor")}</p>
                </div>

            ) : (

                <div className="bg-white rounded-xl p-6 mt-6">
                    <p className="text-slate-500">
                        {t("This module will be connected shortly.")}
                    </p>
                </div>

            )}

        </DashboardLayout>
    );
}

export default DoctorDashboard;