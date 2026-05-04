import DashboardHeader from "@/components/layout/DashboardHeader";
import { Download } from "lucide-react";

export const metadata = { title: "Rapports — SmartCenter" };

const REPORTS = [
  { title: "Rapport financier mensuel", description: "Résumé des paiements du mois en cours." },
  { title: "Rapport de présence", description: "Statistiques de présence par groupe." },
  { title: "Rapport des élèves", description: "Liste complète avec statut de paiement." },
];

export default function ReportsPage() {
  return (
    <>
      <DashboardHeader title="Rapports" />
      <main className="p-6">
        <p className="text-sm text-gray-500 mb-6">Générez et exportez vos rapports.</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {REPORTS.map((r) => (
            <div key={r.title} className="bg-white border rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-1">{r.title}</h3>
              <p className="text-sm text-gray-500 mb-4">{r.description}</p>
              <button className="flex items-center gap-2 text-indigo-600 text-sm font-medium hover:text-indigo-700">
                <Download size={16} />
                Exporter PDF
              </button>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
