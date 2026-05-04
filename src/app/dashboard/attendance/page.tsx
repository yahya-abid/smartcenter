import DashboardHeader from "@/components/layout/DashboardHeader";

export const metadata = { title: "Présence — SmartCenter" };

export default function AttendancePage() {
  return (
    <>
      <DashboardHeader title="Présence" />
      <main className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-500">Enregistrez et suivez la présence des élèves.</p>
          <button className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
            Prendre la présence
          </button>
        </div>
        <div className="bg-white border rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500 text-sm">Sélectionnez un groupe pour commencer.</p>
        </div>
      </main>
    </>
  );
}
