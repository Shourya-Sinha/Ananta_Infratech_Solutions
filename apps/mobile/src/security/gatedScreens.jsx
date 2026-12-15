import { SiteFinanceScreen } from "@/features/manager/SiteFinanceScreen";
import { WorkerSalaryScreen } from "@/features/worker/WorkerSalaryScreen";
import { withSensitiveGate } from "./SensitiveGate";

/** Salary and finance screens: PIN / fingerprint, device check and screenshot blocking. */
export const GatedSiteFinanceScreen = withSensitiveGate(SiteFinanceScreen);
export const GatedWorkerSalaryScreen = withSensitiveGate(WorkerSalaryScreen);
