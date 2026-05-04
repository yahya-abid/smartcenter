import Link from "next/link";

export const metadata = { title: "Tarifs — SmartCenter" };

export default function PricingPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-20">
      <h1 className="text-4xl font-bold text-gray-900 mb-4 text-center">Tarifs simples et transparents</h1>
      <p className="text-gray-600 text-center mb-16">Essai gratuit de 14 jours. Aucune carte bancaire requise.</p>

      <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
        <div className="border rounded-2xl p-8 bg-white shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Mensuel</h2>
          <p className="text-4xl font-bold text-gray-900 mb-1">
            29 MAD<span className="text-base font-normal text-gray-500">/mois</span>
          </p>
          <p className="text-gray-500 text-sm mb-6">Facturé mensuellement</p>
          <Link href="/sign-up" className="block w-full text-center bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
            Commencer
          </Link>
          <ul className="mt-6 space-y-2 text-gray-600 text-sm">
            {PLAN_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2"><span className="text-green-500">✓</span>{f}</li>
            ))}
          </ul>
        </div>

        <div className="border-2 border-indigo-500 rounded-2xl p-8 bg-indigo-50 shadow-md relative">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs px-3 py-1 rounded-full font-semibold">
            Meilleure valeur
          </span>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Annuel</h2>
          <p className="text-4xl font-bold text-gray-900 mb-1">
            290 MAD<span className="text-base font-normal text-gray-500">/an</span>
          </p>
          <p className="text-gray-500 text-sm mb-6">Économisez 2 mois</p>
          <Link href="/sign-up" className="block w-full text-center bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
            Commencer
          </Link>
          <ul className="mt-6 space-y-2 text-gray-600 text-sm">
            {PLAN_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2"><span className="text-green-500">✓</span>{f}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const PLAN_FEATURES = [
  "Élèves illimités",
  "Professeurs illimités",
  "Groupes illimités",
  "Gestion des paiements",
  "Présence & rapports",
  "Reçus PDF automatiques",
  "Support prioritaire",
];
