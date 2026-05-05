import DashboardHeader from "@/components/layout/DashboardHeader";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function StudentDetailPage({ params }: Props) {
  const { id } = await params;
  const centerId = await getCurrentCenterId();

  if (!centerId) notFound();

  const student = await prisma.student.findFirst({
    where: {
      id,
      centerId,
    },
  });

  if (!student) notFound();

  return (
    <>
      <DashboardHeader title="Fiche élève" />

      <main className="p-6">
        <div className="bg-white border rounded-xl p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {student.firstName} {student.lastName}
            </h2>
            <p className="text-sm text-gray-500">ID: {student.id}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Email</p>
              <p>{student.email || "—"}</p>
            </div>

            <div>
              <p className="text-gray-500">Téléphone</p>
              <p>{student.phone || "—"}</p>
            </div>

            <div>
              <p className="text-gray-500">Parent</p>
              <p>{student.parentName || "—"}</p>
            </div>

            <div>
              <p className="text-gray-500">Téléphone parent</p>
              <p>{student.parentPhone || "—"}</p>
            </div>

            <div>
              <p className="text-gray-500">Adresse</p>
              <p>{student.address || "—"}</p>
            </div>

            <div>
              <p className="text-gray-500">Statut</p>
              <p>{student.isActive ? "Actif" : "Inactif"}</p>
            </div>
          </div>

          {student.notes && (
            <div>
              <p className="text-gray-500 text-sm">Notes</p>
              <p className="text-sm">{student.notes}</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}