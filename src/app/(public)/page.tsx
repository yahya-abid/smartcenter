import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6">
            Gérez votre centre scolaire avec SmartCenter
          </h1>
          <p className="text-xl text-indigo-100 mb-10 max-w-2xl mx-auto">
            La plateforme SaaS tout-en-un pour digitaliser, centraliser et automatiser la
            gestion de votre centre de soutien scolaire ou de langues.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link
              href="/sign-up"
              className="bg-white text-indigo-600 font-semibold px-8 py-3 rounded-lg hover:bg-indigo-50 transition"
            >
              Essai gratuit 14 jours
            </Link>
            <Link
              href="/features"
              className="border border-white text-white font-semibold px-8 py-3 rounded-lg hover:bg-white/10 transition"
            >
              Voir les fonctionnalités
            </Link>
          </div>
        </div>
      </section>

      {/* Features overview */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Tout ce dont vous avez besoin
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-white rounded-xl p-6 shadow-sm border">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-lg text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-600 text-sm">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-indigo-600 text-white text-center">
        <h2 className="text-3xl font-bold mb-4">Prêt à moderniser votre centre ?</h2>
        <p className="text-indigo-100 mb-8">Démarrez gratuitement, sans carte bancaire.</p>
        <Link
          href="/sign-up"
          className="bg-white text-indigo-600 font-semibold px-8 py-3 rounded-lg hover:bg-indigo-50 transition"
        >
          Créer un compte gratuit
        </Link>
      </section>
    </div>
  );
}

const FEATURES = [
  {
    icon: "👨‍🎓",
    title: "Gestion des élèves",
    description: "Ajoutez, modifiez et suivez chaque élève avec son historique complet.",
  },
  {
    icon: "👨‍🏫",
    title: "Gestion des professeurs",
    description: "Gérez les professeurs, leurs matières et leurs affectations aux groupes.",
  },
  {
    icon: "📚",
    title: "Groupes & classes",
    description: "Organisez les élèves par groupes et classes avec leurs horaires.",
  },
  {
    icon: "💳",
    title: "Paiements",
    description: "Suivez les paiements mensuels, générez des reçus automatiquement.",
  },
  {
    icon: "📋",
    title: "Présence",
    description: "Enregistrez la présence et suivez les absences en temps réel.",
  },
  {
    icon: "📊",
    title: "Rapports",
    description: "Obtenez des rapports détaillés sur l'activité et les finances.",
  },
];
