import {useLanguage} from "../utils/language";
import { HeartPulse } from "lucide-react";

function Footer() {
 const {t}=useLanguage();
    return (
        <footer className="bg-slate-900 text-white py-10">
            <div className="max-w-7xl mx-auto px-6">

                <div className="flex items-center gap-2">
                    <HeartPulse className="text-teal-400" size={30} />

                    <h2 className="text-2xl font-bold">
                        MediFlowX
                    </h2>
                </div>

                <p className="text-slate-400 mt-3">
                    {t("Smarter Queues. Better Care.")}
                </p>

                <p className="text-slate-400 mt-2 max-w-md">
                    {t("Simplifying hospital visits through smart OPD management and digital healthcare solutions.")}
                </p>

                <hr className="border-slate-700 my-6" />

                <p className="text-center text-sm text-slate-400">
                    © {new Date().getFullYear()} MediFlowX.
                    {t("All rights reserved.")}
                </p>

            </div>
        </footer>
    );
}

export default Footer;