import DashboardHeader from "@/components/layout/DashboardHeader";
import { Plus } from "lucide-react";

export const metadata = { title: "Matières — SmartCenter" };

export default function SubjectsPage() {
  return (
    <>
      <DashboardHeader title="Matières" />
      <main className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-500">Gérez les matières enseignées.</p>
          <button className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
            <Plus size={16} />
            Ajouter une matière
          </button>
        </div>
        <div className="bg-white border rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500 text-sm">Aucune matière pour le moment.</p>
        </div>
      </main>
    </>
  );
}
