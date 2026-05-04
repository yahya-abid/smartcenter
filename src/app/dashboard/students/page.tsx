import DashboardHeader from "@/components/layout/DashboardHeader";
import Link from "next/link";
import { Plus } from "lucide-react";

export const metadata = { title: "Élèves — SmartCenter" };

export default async function StudentsPage() {
  return (
    <>
      <DashboardHeader title="Gestion des élèves" />
      <main className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-500">Gérez tous les élèves de votre centre.</p>
          <Link
            href="/dashboard/students/new"
            className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus size={16} />
            Ajouter un élève
          </Link>
        </div>

        <div className="bg-white border rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500 text-sm">
            Aucun élève pour le moment. Commencez par en ajouter un.
          </p>
        </div>
      </main>
    </>
  );
}
