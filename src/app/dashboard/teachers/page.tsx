import DashboardHeader from "@/components/layout/DashboardHeader";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";

export const metadata = { title: "Professeurs — SmartCenter" };

export default async function TeachersPage() {
  const centerId = await getCurrentCenterId();

  if (!centerId) {
    return (
      <>
        <DashboardHeader title="Gestion des professeurs" />
        <main className="p-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-sm text-red-600">Aucun centre trouvé.</p>
          </div>
        </main>
      </>
    );
  }

  const teachers = await prisma.teacher.findMany({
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
      <DashboardHeader title="Gestion des professeurs" />

      <main className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-500">
            Gérez tous les professeurs de votre centre.
          </p>

          <Link
            href="/dashboard/teachers/new"
            className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus size={16} />
            Ajouter un professeur
          </Link>
        </div>

        {teachers.length === 0 ? (
          <div className="bg-white border rounded-xl shadow-sm p-8 text-center">
            <p className="text-gray-500 text-sm">
              Aucun professeur pour le moment. Commencez par en ajouter un.
            </p>
          </div>
        ) : (
          <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left p-4 font-medium">Nom</th>
                  <th className="text-left p-4 font-medium">Spécialité</th>
                  <th className="text-left p-4 font-medium">Téléphone</th>
                  <th className="text-right p-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {teachers.map((teacher) => (
                  <tr key={teacher.id} className="border-b last:border-0">
                    <td className="p-4">
                      {teacher.firstName} {teacher.lastName}
                    </td>
                    <td className="p-4">{teacher.specialty || "—"}</td>
                    <td className="p-4">{teacher.phone || "—"}</td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/dashboard/teachers/${teacher.id}`}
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