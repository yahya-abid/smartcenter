import DashboardHeader from "@/components/layout/DashboardHeader";
import Link from "next/link";

export const metadata = { title: "Abonnement — SmartCenter" };

export default function SubscriptionPage() {
  return (
    <>
      <DashboardHeader title="Abonnement" />
      <main className="p-6 max-w-2xl">
        <div className="bg-white border rounded-xl p-6 shadow-sm mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">Plan actuel</h2>
              <p className="text-2xl font-bold text-indigo-600 mt-1">Essai gratuit</p>
              <p className="text-sm text-gray-500 mt-1">14 jours restants</p>
            </div>
            <span className="bg-yellow-100 text-yellow-700 text-xs font-semibold px-3 py-1 rounded-full">
              TRIALING
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {[
            { name: "Mensuel", price: "29 MAD/mois", priceId: "monthly" },
            { name: "Annuel", price: "290 MAD/an", priceId: "annual", badge: "Économisez 2 mois" },
          ].map((plan) => (
            <div key={plan.priceId} className="border rounded-xl p-6 bg-white shadow-sm">
              <h3 className="font-semibold text-gray-900">{plan.name}</h3>
              {"badge" in plan && (
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                  {plan.badge}
                </span>
              )}
              <p className="text-xl font-bold text-gray-900 mt-2">{plan.price}</p>
              <button className="mt-4 w-full bg-indigo-600 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-indigo-700 transition">
                Souscrire
              </button>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
