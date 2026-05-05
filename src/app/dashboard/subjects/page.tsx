import DashboardHeader from "@/components/layout/DashboardHeader";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";

export const metadata = { title: "Matières — SmartCenter" };

export default async function SubjectsPage() {
  const centerId = await getCurrentCenterId();

  if (!centerId) {
    return (
      <>
        <DashboardHeader title="Matières" />
        <main className="p-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-sm text-red-600">Aucun centre trouvé.</p>
          </div>
        </main>
      </>
    );
  }

  const subjects = await prisma.subject.findMany({
    where: {
      centerId,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      _count: {
        select: {
          groups: true,
        },
      },
    },
  });

  return (
    <>
      <DashboardHeader title="Matières" />

      <main className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-500">
            Gérez les matières enseignées dans votre centre.
          </p>

          <Link
            href="/dashboard/subjects/new"
            className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus size={16} />
            Ajouter une matière
          </Link>
        </div>

        {subjects.length === 0 ? (
          <div className="bg-white border rounded-xl shadow-sm p-8 text-center">
            <p className="text-gray-500 text-sm">
              Aucune matière pour le moment. Commencez par en ajouter une.
            </p>
          </div>
        ) : (
          <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left p-4 font-medium">Nom</th>
                  <th className="text-left p-4 font-medium">Couleur</th>
                  <th className="text-left p-4 font-medium">Groupes</th>
                </tr>
              </thead>

              <tbody>
                {subjects.map((subject) => (
                  <tr key={subject.id} className="border-b last:border-0">
                    <td className="p-4 font-medium">{subject.name}</td>

                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-4 w-4 rounded-full border"
                          style={{ backgroundColor: subject.color }}
                        />
                        <span>{subject.color}</span>
                      </div>
                    </td>

                    <td className="p-4">{subject._count.groups}</td>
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