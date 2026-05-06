import DashboardHeader from "@/components/layout/DashboardHeader";
import { prisma } from "@/lib/prisma";
import { getCurrentCenterId } from "@/lib/current-center";
import SettingsForm from "./SettingsForm";

export const metadata = { title: "Paramètres — SmartCenter" };

export default async function SettingsPage() {
  const centerId = await getCurrentCenterId();

  if (!centerId) {
    return (
      <>
        <DashboardHeader title="Paramètres du centre" />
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
        <DashboardHeader title="Paramètres du centre" />
        <main className="p-6 max-w-2xl">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <p className="text-sm text-red-600">Centre introuvable.</p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <DashboardHeader title="Paramètres du centre" />

      <main className="p-6 max-w-2xl">
        <SettingsForm
          initialData={{
            name: center.name,
            email: center.email ?? "",
            phone: center.phone ?? "",
            address: center.address ?? "",
          }}
        />
      </main>
    </>
  );
}