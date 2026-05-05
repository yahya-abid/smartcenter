import DashboardHeader from "@/components/layout/DashboardHeader";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";

export const metadata = { title: "Paiements — SmartCenter" };

const STATUS_STYLES: Record<string, string> = {
  PAID: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  LATE: "bg-red-100 text-red-700",
  PARTIAL: "bg-orange-100 text-orange-700",
  CANCELED: "bg-gray-100 text-gray-700",
};

const STATUS_LABELS: Record<string, string> = {
  PAID: "Payé",
  PENDING: "En attente",
  LATE: "En retard",
  PARTIAL: "Partiel",
  CANCELED: "Annulé",
};

export default async function PaymentsPage() {
  const centerId = await getCurrentCenterId();

  if (!centerId) {
    return (
      <>
        <DashboardHeader title="Paiements" />
        <main className="p-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-sm text-red-600">Aucun centre trouvé.</p>
          </div>
        </main>
      </>
    );
  }

  const [payments, paidCount, pendingCount, lateCount, totalPayments] =
  await Promise.all([
    prisma.payment.findMany({
      where: {
        centerId,
      },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        receipt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.payment.count({
      where: {
        centerId,
        status: "PAID",
      },
    }),

    prisma.payment.count({
      where: {
        centerId,
        status: "PENDING",
      },
    }),

    prisma.payment.count({
      where: {
        centerId,
        status: "LATE",
      },
    }),

    prisma.payment.aggregate({
      where: {
        centerId,
        status: "PAID",
      },
      _sum: {
        amount: true,
      },
    }),
  ]);

const totalAmount = totalPayments._sum.amount ?? 0;
  return (
    <>
      <DashboardHeader title="Paiements" />

      <main className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-500">
            Suivi des paiements mensuels des élèves.
          </p>

          <Link
            href="/dashboard/payments/new"
            className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            <Plus size={16} />
            Enregistrer un paiement
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="border rounded-xl p-4 border-green-200 bg-green-50">
            <p className="text-xs font-medium text-gray-600">Payés</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {paidCount}
            </p>
          </div>

          <div className="border rounded-xl p-4 border-yellow-200 bg-yellow-50">
            <p className="text-xs font-medium text-gray-600">En attente</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {pendingCount}
            </p>
          </div>

          <div className="border rounded-xl p-4 border-red-200 bg-red-50">
            <p className="text-xs font-medium text-gray-600">En retard</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {lateCount}
            </p>
          </div>

          <div className="border rounded-xl p-4 border-indigo-200 bg-indigo-50">
            <p className="text-xs font-medium text-gray-600">Total payé</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {totalAmount} MAD
            </p>
          </div>
        </div>

        {payments.length === 0 ? (
          <div className="bg-white border rounded-xl shadow-sm p-8 text-center">
            <p className="text-gray-500 text-sm">
              Aucun paiement enregistré.
            </p>
          </div>
        ) : (
          <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left p-4 font-medium">Élève</th>
                  <th className="text-left p-4 font-medium">Mois</th>
                  <th className="text-left p-4 font-medium">Montant</th>
                  <th className="text-left p-4 font-medium">Méthode</th>
                  <th className="text-left p-4 font-medium">Statut</th>
                  <th className="text-left p-4 font-medium">Reçu</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-b last:border-0">
                    <td className="p-4">
                      {payment.student.firstName} {payment.student.lastName}
                    </td>

                    <td className="p-4">
                      {payment.month}/{payment.year}
                    </td>

                    <td className="p-4 font-medium">
                      {payment.amount} MAD
                    </td>

                    <td className="p-4">{payment.method}</td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          STATUS_STYLES[payment.status] ??
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {STATUS_LABELS[payment.status] ?? payment.status}
                      </span>
                    </td>

                    <td className="p-4">
                      {payment.receipt ? "Généré" : "En attente"}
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