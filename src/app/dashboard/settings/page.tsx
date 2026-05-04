import DashboardHeader from "@/components/layout/DashboardHeader";

export const metadata = { title: "Paramètres — SmartCenter" };

export default function SettingsPage() {
  return (
    <>
      <DashboardHeader title="Paramètres du centre" />
      <main className="p-6 max-w-2xl">
        <div className="bg-white border rounded-xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="font-semibold text-gray-900 mb-4">Informations générales</h2>
            <div className="grid gap-4">
              {[
                { label: "Nom du centre", type: "text", placeholder: "Ex: Centre Al Amal" },
                { label: "Email de contact", type: "email", placeholder: "contact@centre.ma" },
                { label: "Téléphone", type: "tel", placeholder: "+212 6XX XXX XXX" },
                { label: "Adresse", type: "text", placeholder: "Adresse complète" },
              ].map((field) => (
                <div key={field.label}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="pt-4 border-t">
            <button className="bg-indigo-600 text-white text-sm font-medium px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition">
              Enregistrer les modifications
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
