export const metadata = { title: "Fonctionnalités — SmartCenter" };

export default function FeaturesPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-20">
      <h1 className="text-4xl font-bold text-gray-900 mb-4 text-center">Fonctionnalités</h1>
      <p className="text-gray-600 text-center mb-16 max-w-2xl mx-auto">
        SmartCenter offre tout ce qu'il faut pour gérer votre centre efficacement.
      </p>
      <div className="grid md:grid-cols-2 gap-10">
        {FEATURES.map((section) => (
          <div key={section.category}>
            <h2 className="text-xl font-semibold text-indigo-600 mb-4">{section.category}</h2>
            <ul className="space-y-2">
              {section.items.map((item) => (
                <li key={item} className="flex items-start gap-2 text-gray-700">
                  <span className="text-green-500 mt-0.5">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

const FEATURES = [
  {
    category: "Gestion des élèves",
    items: ["Fiche élève complète", "Recherche et filtres", "Historique des paiements", "Suivi des absences"],
  },
  {
    category: "Gestion des professeurs",
    items: ["Profil professeur", "Affectation aux groupes", "Suivi des matières", "Gestion du salaire"],
  },
  {
    category: "Groupes & Planification",
    items: ["Création de groupes", "Horaires", "Capacité maximale", "Multi-matières"],
  },
  {
    category: "Paiements & Facturation",
    items: ["Suivi mensuel", "Statuts de paiement", "Génération de reçus PDF", "Rappels automatiques"],
  },
  {
    category: "Présence",
    items: ["Pointage par groupe", "Statistiques d'absences", "Historique complet", "Export des données"],
  },
  {
    category: "Rapports & Analytics",
    items: ["Tableau de bord", "Rapports financiers", "Taux de présence", "Export Excel/PDF"],
  },
];
