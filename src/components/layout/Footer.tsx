import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t bg-gray-50 py-12 px-6">
      <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
        <div>
          <p className="font-bold text-lg text-indigo-600 mb-2">SmartCenter</p>
          <p className="text-sm text-gray-500">
            La plateforme SaaS pour gérer vos centres scolaires.
          </p>
        </div>
        <div>
          <p className="font-semibold text-gray-800 mb-3">Produit</p>
          <ul className="space-y-2 text-sm text-gray-600">
            <li><Link href="/features" className="hover:text-gray-900">Fonctionnalités</Link></li>
            <li><Link href="/pricing" className="hover:text-gray-900">Tarifs</Link></li>
            <li><Link href="/contact" className="hover:text-gray-900">Contact</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-gray-800 mb-3">Compte</p>
          <ul className="space-y-2 text-sm text-gray-600">
            <li><Link href="/sign-in" className="hover:text-gray-900">Connexion</Link></li>
            <li><Link href="/sign-up" className="hover:text-gray-900">Inscription</Link></li>
          </ul>
        </div>
      </div>
      <p className="text-center text-xs text-gray-400 mt-10">
        © {new Date().getFullYear()} SmartCenter. Tous droits réservés.
      </p>
    </footer>
  );
}
