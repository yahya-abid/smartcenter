import DashboardHeader from "@/components/layout/DashboardHeader";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";
import {
  Users,
  GraduationCap,
  CreditCard,
  ClipboardList,
  FileText,
  Download,
} from "lucide-react";

export const metadata = { title: "Rapports — SmartCenter" };

const EXPORT_REPORTS = [
  {
    key: "financial",
    title: "Rapport financier",
    description: "Exportez les paiements, montants, méthodes et statuts.",
  },
  {
    key: "attendance",
    title: "Rapport de présence",
    description: "Exportez l’historique des présences par élève et par groupe.",
  },
  {
    key: "students",
    title: "Rapport des élèves",
    description: "Exportez la liste des élèves avec groupes et paiements.",
  },
];

export default async function ReportsPage() {
  const centerId = await getCurrentCenterId();

  if (!centerId) {
    return (
      <>
        <DashboardHeader title="Rapports" />
        <main className="p-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-sm text-red-600">Aucun centre trouvé.</p>
          </div>
        </main>
      </>
    );
  }

  const [
    totalStudents,
    totalTeachers,
    totalGroups,
    totalPayments,
    paidPayments,
    pendingPayments,
    totalRevenue,
    totalAttendances,
  ] = await Promise.all([
    prisma.student.count({
      where: { centerId, isActive: true },
    }),

    prisma.teacher.count({
      where: { centerId, isActive: true },
    }),

    prisma.group.count({
      where: { centerId, isActive: true },
    }),

    prisma.payment.count({
      where: { centerId },
    }),

    prisma.payment.count({
      where: { centerId, status: "PAID" },
    }),

    prisma.payment.count({
      where: { centerId, status: "PENDING" },
    }),

    prisma.payment.aggregate({
      where: { centerId, status: "PAID" },
      _sum: { amount: true },
    }),

    prisma.attendance.count({
      where: { centerId },
    }),
  ]);

  const revenue = totalRevenue._sum.amount ?? 0;

  const stats = [
    {
      title: "Élèves actifs",
      value: totalStudents,
      description: "Nombre total d’élèves actifs",
      icon: <Users size={20} />,
    },
    {
      title: "Professeurs",
      value: totalTeachers,
      description: "Professeurs actifs",
      icon: <GraduationCap size={20} />,
    },
    {
      title: "Groupes",
      value: totalGroups,
      description: "Groupes actifs",
      icon: <ClipboardList size={20} />,
    },
    {
      title: "Paiements",
      value: totalPayments,
      description: `${paidPayments} payés / ${pendingPayments} en attente`,
      icon: <CreditCard size={20} />,
    },
    {
      title: "Revenus",
      value: `${revenue} MAD`,
      description: "Total des paiements payés",
      icon: <CreditCard size={20} />,
    },
    {
      title: "Présences",
      value: totalAttendances,
      description: "Total des présences enregistrées",
      icon: <ClipboardList size={20} />,
    },
  ];

  return (
    <>
      <DashboardHeader title="Rapports" />

      <main className="p-6 space-y-8">
        <section>
          <p className="text-sm text-gray-500 mb-6">
            Consultez les statistiques globales de votre centre.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.map((report) => (
              <div
                key={report.title}
                className="bg-white border rounded-xl p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">
                    {report.title}
                  </h3>

                  <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    {report.icon}
                  </div>
                </div>

                <p className="text-3xl font-bold text-gray-900">
                  {report.value}
                </p>

                <p className="text-sm text-gray-500 mt-2">
                  {report.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Exports disponibles
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Téléchargez vos rapports au format PDF ou Excel.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {EXPORT_REPORTS.map((report) => (
              <div
                key={report.key}
                className="bg-white border rounded-xl p-6 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <FileText size={18} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {report.title}
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-gray-500 mb-5">
                  {report.description}
                </p>

                <div className="flex gap-3">
                  <a
                    href={`/api/reports/export?report=${report.key}&format=pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Download size={15} />
                    PDF
                  </a>

                  <a
                    href={`/api/reports/export?report=${report.key}&format=xlsx`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Download size={15} />
                    Excel
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}