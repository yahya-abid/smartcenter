import DashboardHeader from "@/components/layout/DashboardHeader";
import { Plus } from "lucide-react";

export const metadata = { title: "Paiements — SmartCenter" };

const STATUS_STYLES: Record<string, string> = {
  PAID: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  LATE: "bg-red-100 text-red-700",
  PARTIAL: "bg-orange-100 text-orange-700",
};

export default function PaymentsPage() {
  return (
    <>
      <DashboardHeader title="Paiements" />
      <main className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-500">Suivi des paiements mensuels des élèves.</p>
          <button className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
            <Plus size={16} />
            Enregistrer un paiement
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Payés", count: "—", style: "border-green-200 bg-green-50" },
            { label: "En attente", count: "—", style: "border-yellow-200 bg-yellow-50" },
            { label: "En retard", count: "—", style: "border-red-200 bg-red-50" },
            { label: "Total du mois", count: "—", style: "border-indigo-200 bg-indigo-50" },
          ].map((stat) => (
            <div key={stat.label} className={`border rounded-xl p-4 ${stat.style}`}>
              <p className="text-xs font-medium text-gray-600">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stat.count}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500 text-sm">Aucun paiement enregistré.</p>
        </div>
      </main>
    </>
  );
}

export { STATUS_STYLES };
