import DashboardHeader from "@/components/layout/DashboardHeader";
import StatsCard from "@/components/dashboard/StatsCard";
import { Users, GraduationCap, CreditCard, ClipboardList } from "lucide-react";

export const metadata = { title: "Tableau de bord — SmartCenter" };

export default function DashboardPage() {
  return (
    <>
      <DashboardHeader title="Tableau de bord" />
      <main className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Élèves actifs"
            value="—"
            description="Total inscrits"
            icon={<Users size={20} />}
          />
          <StatsCard
            title="Professeurs"
            value="—"
            description="En activité"
            icon={<GraduationCap size={20} />}
          />
          <StatsCard
            title="Paiements reçus"
            value="—"
            description="Ce mois-ci"
            icon={<CreditCard size={20} />}
          />
          <StatsCard
            title="Présences"
            value="—"
            description="Cette semaine"
            icon={<ClipboardList size={20} />}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Paiements en attente</h2>
            <p className="text-sm text-gray-500">Aucun paiement en attente.</p>
          </div>
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Activité récente</h2>
            <p className="text-sm text-gray-500">Aucune activité récente.</p>
          </div>
        </div>
      </main>
    </>
  );
}
