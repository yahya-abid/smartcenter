import DashboardHeader from "@/components/layout/DashboardHeader";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TeacherDetailPage({ params }: Props) {
  const { id } = await params;
  const centerId = await getCurrentCenterId();

  if (!centerId) notFound();

  const teacher = await prisma.teacher.findFirst({
    where: {
      id,
      centerId,
    },
    include: {
      groups: true,
    },
  });

  if (!teacher) notFound();

  return (
    <>
      <DashboardHeader title="Fiche professeur" />

      <main className="p-6">
        <div className="bg-white border rounded-xl p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {teacher.firstName} {teacher.lastName}
            </h2>
            <p className="text-sm text-gray-500">ID: {teacher.id}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Email</p>
              <p>{teacher.email || "—"}</p>
            </div>

            <div>
              <p className="text-gray-500">Téléphone</p>
              <p>{teacher.phone || "—"}</p>
            </div>

            <div>
              <p className="text-gray-500">Spécialité</p>
              <p>{teacher.specialty || "—"}</p>
            </div>

            <div>
              <p className="text-gray-500">Salaire</p>
              <p>{teacher.salary ? `${teacher.salary} MAD` : "—"}</p>
            </div>

            <div>
              <p className="text-gray-500">Statut</p>
              <p>{teacher.isActive ? "Actif" : "Inactif"}</p>
            </div>

            <div>
              <p className="text-gray-500">Groupes</p>
              <p>{teacher.groups.length}</p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}