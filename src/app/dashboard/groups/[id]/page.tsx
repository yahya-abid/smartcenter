import DashboardHeader from "@/components/layout/DashboardHeader";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";
import EnrollStudentClient from "../EnrollStudentClient";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function GroupDetailPage({ params }: Props) {
  const { id } = await params;
  const centerId = await getCurrentCenterId();

  if (!centerId) {
    notFound();
  }

  const group = await prisma.group.findFirst({
    where: {
      id,
      centerId,
    },
    include: {
      subject: true,
      teacher: true,
      enrollments: {
        where: {
          isActive: true,
        },
        include: {
          student: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!group) {
    notFound();
  }

  return (
    <>
      <DashboardHeader title="Détail du groupe" />

      <main className="p-6 space-y-6">
        <div className="bg-white border rounded-xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {group.name}
            </h2>
            <p className="text-sm text-gray-500">ID: {group.id}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Matière</p>
              <p>{group.subject ? group.subject.name : "—"}</p>
            </div>

            <div>
              <p className="text-gray-500">Professeur</p>
              <p>
                {group.teacher
                  ? `${group.teacher.firstName} ${group.teacher.lastName}`
                  : "—"}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Planning</p>
              <p>{group.schedule || "—"}</p>
            </div>

            <div>
              <p className="text-gray-500">Prix mensuel</p>
              <p>{group.monthlyFee} MAD</p>
            </div>

            <div>
              <p className="text-gray-500">Capacité</p>
              <p>
                {group.enrollments.length}/{group.maxCapacity}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Statut</p>
              <p>{group.isActive ? "Actif" : "Inactif"}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">
            Ajouter un élève au groupe
          </h3>

          <EnrollStudentClient groupId={group.id} />
        </div>

        <div className="bg-white border rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">
            Élèves inscrits
          </h3>

          {group.enrollments.length === 0 ? (
            <p className="text-sm text-gray-500">
              Aucun élève inscrit dans ce groupe.
            </p>
          ) : (
            <div className="space-y-3">
              {group.enrollments.map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="flex items-center justify-between rounded-lg border p-3 text-sm"
                >
                  <span>
                    {enrollment.student.firstName}{" "}
                    {enrollment.student.lastName}
                  </span>

                  <span className="text-gray-500">
                    {enrollment.isActive ? "Actif" : "Inactif"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}