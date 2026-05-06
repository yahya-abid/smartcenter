import DashboardHeader from "@/components/layout/DashboardHeader";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";

export const metadata = { title: "Abonnement — SmartCenter" };

const STATUS_LABELS: Record<string, string> = {
  TRIALING: "Essai gratuit",
  ACTIVE: "Actif",
  PAST_DUE: "Paiement en retard",
  CANCELED: "Annulé",
  UNPAID: "Non payé",
};

const STATUS_STYLES: Record<string, string> = {
  TRIALING: "bg-yellow-100 text-yellow-700",
  ACTIVE: "bg-green-100 text-green-700",
  PAST_DUE: "bg-orange-100 text-orange-700",
  CANCELED: "bg-gray-100 text-gray-700",
  UNPAID: "bg-red-100 text-red-700",
};

export default async function SubscriptionPage() {
  const centerId = await getCurrentCenterId();

  if (!centerId) {
    return (
      <>
        <DashboardHeader title="Abonnement" />
        <main className="p-6 max-w-2xl">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-sm text-red-600">Aucun centre trouvé.</p>
          </div>
        </main>
      </>
    );
  }

  const center = await prisma.center.findUnique({
    where: { id: centerId },
  });

  if (!center) {
    return (
      <>
        <DashboardHeader title="Abonnement" />
        <main className="p-6 max-w-2xl">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-sm text-red-600">Centre introuvable.</p>
          </div>
        </main>
      </>
    );
  }

  const status = center.subscriptionStatus;
  const statusLabel = STATUS_LABELS[status] ?? status;
  const statusStyle = STATUS_STYLES[status] ?? "bg-gray-100 text-gray-700";

  return (
    <>
      <DashboardHeader title="Abonnement" />

      <main className="p-6 max-w-2xl">
        <div className="bg-white border rounded-xl p-6 shadow-sm mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">Plan actuel</h2>

              <p className="text-2xl font-bold text-indigo-600 mt-1">
                {statusLabel}
              </p>

              <p className="text-sm text-gray-500 mt-1">
                Centre: {center.name}
              </p>

              {center.currentPeriodEnd && (
                <p className="text-sm text-gray-500 mt-1">
                  Fin de période:{" "}
                  {new Date(center.currentPeriodEnd).toLocaleDateString(
                    "fr-FR"
                  )}
                </p>
              )}
            </div>

            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full ${statusStyle}`}
            >
              {status}
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="border rounded-xl p-6 bg-white shadow-sm">
            <h3 className="font-semibold text-gray-900">Mensuel</h3>
            <p className="text-xl font-bold text-gray-900 mt-2">
              29 MAD/mois
            </p>
            <button
              disabled
              className="mt-4 w-full bg-gray-300 text-white text-sm font-medium py-2.5 rounded-lg cursor-not-allowed"
            >
              Stripe bientôt disponible
            </button>
          </div>

          <div className="border rounded-xl p-6 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-gray-900">Annuel</h3>

              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                Économisez 2 mois
              </span>
            </div>

            <p className="text-xl font-bold text-gray-900 mt-2">
              290 MAD/an
            </p>

            <button
              disabled
              className="mt-4 w-full bg-gray-300 text-white text-sm font-medium py-2.5 rounded-lg cursor-not-allowed"
            >
              Stripe bientôt disponible
            </button>
          </div>
        </div>
      </main>
    </>
  );
}