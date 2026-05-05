import DashboardHeader from "@/components/layout/DashboardHeader";
import AttendanceClient from "./AttendanceClient";

export const metadata = { title: "Présence — SmartCenter" };

export default function AttendancePage() {
  return (
    <>
      <DashboardHeader title="Présence" />
      <AttendanceClient />
    </>
  );
}