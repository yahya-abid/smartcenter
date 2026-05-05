import DashboardHeader from "@/components/layout/DashboardHeader";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";

export const metadata = { title: "Groupes — SmartCenter" };

export default async function GroupsPage() {
  const centerId = await getCurrentCenterId();

  if (!centerId) {
    return (
      <>
        <DashboardHeader title="Groupes & Classes" />
        <main className="p-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-sm text-red-600">Aucun centre trouvé.</p>
          </div>
        </main>
      </>
    );
  }

  const groups = await prisma.group.findMany({
    where: {
      centerId,
      isActive: true,
    },
    include: {
      subject: true,
      teacher: true,
      _count: {
        select: {
          enrollments: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <>
      <DashboardHeader title="Groupes & Classes" />

      <main className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-500">
            Gérez les groupes et les classes.
          </p>

          <Link
            href="/dashboard/groups/new"
            className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus size={16} />
            Créer un groupe
          </Link>
        </div>

        {groups.length === 0 ? (
          <div className="bg-white border rounded-xl shadow-sm p-8 text-center">
            <p className="text-gray-500 text-sm">
              Aucun groupe pour le moment.
            </p>
          </div>
        ) : (
          <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left p-4 font-medium">Nom</th>
                  <th className="text-left p-4 font-medium">Matière</th>
                  <th className="text-left p-4 font-medium">Professeur</th>
                  <th className="text-left p-4 font-medium">Élèves</th>
                  <th className="text-left p-4 font-medium">Prix</th>
                  <th className="text-right p-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {groups.map((group) => (
                  <tr key={group.id} className="border-b last:border-0">
                    <td className="p-4 font-medium">{group.name}</td>

                    <td className="p-4">
                      {group.subject ? group.subject.name : "—"}
                    </td>

                    <td className="p-4">
                      {group.teacher
                        ? `${group.teacher.firstName} ${group.teacher.lastName}`
                        : "—"}
                    </td>

                    <td className="p-4">
                      {group._count.enrollments}/{group.maxCapacity}
                    </td>

                    <td className="p-4">{group.monthlyFee} MAD</td>

                    <td className="p-4 text-right">
                      <Link
                        href={`/dashboard/groups/${group.id}`}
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