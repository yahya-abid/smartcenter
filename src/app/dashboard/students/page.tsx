import DashboardHeader from "@/components/layout/DashboardHeader";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";

export const metadata = { title: "Élèves — SmartCenter" };

export default async function StudentsPage() {
  const centerId = await getCurrentCenterId();

  if (!centerId) {
    return (
      <>
        <DashboardHeader title="Gestion des élèves" />
        <main className="p-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-sm text-red-600">Aucun centre trouvé.</p>
          </div>
        </main>
      </>
    );
  }

  const students = await prisma.student.findMany({
    where: {
      centerId,
      isActive: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <>
      <DashboardHeader title="Gestion des élèves" />

      <main className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-500">
            Gérez tous les élèves de votre centre.
          </p>

          <Link
            href="/dashboard/students/new"
            className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus size={16} />
            Ajouter un élève
          </Link>
        </div>

        {students.length === 0 ? (
          <div className="bg-white border rounded-xl shadow-sm p-8 text-center">
            <p className="text-gray-500 text-sm">
              Aucun élève pour le moment. Commencez par en ajouter un.
            </p>
          </div>
        ) : (
          <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left p-4 font-medium">Nom</th>
                  <th className="text-left p-4 font-medium">Téléphone</th>
                  <th className="text-left p-4 font-medium">Parent</th>
                  <th className="text-right p-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b last:border-0">
                    <td className="p-4">
                      {student.firstName} {student.lastName}
                    </td>
                    <td className="p-4">{student.phone || "—"}</td>
                    <td className="p-4">{student.parentName || "—"}</td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/dashboard/students/${student.id}`}
                        className="text-indigo-600 hover:underline"
                      >
                        Voir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}