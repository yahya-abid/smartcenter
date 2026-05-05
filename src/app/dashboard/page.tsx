import DashboardHeader from "@/components/layout/DashboardHeader";
import StatsCard from "@/components/dashboard/StatsCard";
import { Users, GraduationCap, CreditCard, ClipboardList } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";

export const metadata = { title: "Tableau de bord — SmartCenter" };

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(now.setDate(diff));
}

export default async function DashboardPage() {
  const centerId = await getCurrentCenterId();

  if (!centerId) {
    return (
      <>
        <DashboardHeader title="Tableau de bord" />
        <main className="p-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-sm text-red-600">Aucun centre trouvé.</p>
            <p className="text-sm text-gray-500 mt-2">
              Cet utilisateur n’est pas encore lié à un centre.
            </p>
          </div>
        </main>
      </>
    );
  }

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  const weekStart = getWeekStart();

  const [
    activeStudents,
    activeTeachers,
    paymentsThisMonth,
    attendancesThisWeek,
    pendingPayments,
  ] = await Promise.all([
    prisma.student.count({
      where: {
        centerId,
        isActive: true,
      },
    }),

    prisma.teacher.count({
      where: {
        centerId,
        isActive: true,
      },
    }),

    prisma.payment.aggregate({
      where: {
        centerId,
        status: "PAID",
        month: currentMonth,
        year: currentYear,
      },
      _sum: {
        amount: true,
      },
    }),

    prisma.attendance.count({
      where: {
        centerId,
        date: {
          gte: weekStart,
        },
      },
    }),

    prisma.payment.findMany({
      where: {
        centerId,
        status: "PENDING",
      },
      include: {
        student: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    }),
  ]);

  const totalPayments = paymentsThisMonth._sum.amount ?? 0;

  return (
    <>
      <DashboardHeader title="Tableau de bord" />

      <main className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Élèves actifs"
            value={activeStudents.toString()}
            description="Total inscrits"
            icon={<Users size={20} />}
          />

          <StatsCard
            title="Professeurs"
            value={activeTeachers.toString()}
            description="En activité"
            icon={<GraduationCap size={20} />}
          />

          <StatsCard
            title="Paiements reçus"
            value={`${totalPayments} MAD`}
            description="Ce mois-ci"
            icon={<CreditCard size={20} />}
          />

          <StatsCard
            title="Présences"
            value={attendancesThisWeek.toString()}
            description="Cette semaine"
            icon={<ClipboardList size={20} />}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">
              Paiements en attente
            </h2>

            {pendingPayments.length === 0 ? (
              <p className="text-sm text-gray-500">
                Aucun paiement en attente.
              </p>
            ) : (
              <div className="space-y-3">
                {pendingPayments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between border rounded-lg p-3"
                  >
                    <div>
                      <p className="font-medium text-sm">
                        {payment.student.firstName} {payment.student.lastName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {payment.month}/{payment.year}
                      </p>
                    </div>

                    <p className="font-semibold text-sm">
                      {payment.amount} MAD
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">
              Activité récente
            </h2>
            <p className="text-sm text-gray-500">
              Aucune activité récente.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}