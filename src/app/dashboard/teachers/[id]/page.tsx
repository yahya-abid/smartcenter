import DashboardHeader from "@/components/layout/DashboardHeader";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TeacherDetailPage({ params }: Props) {
  const { id } = await params;
  if (!id) notFound();

  return (
    <>
      <DashboardHeader title="Fiche professeur" />
      <main className="p-6">
        <div className="bg-white border rounded-xl p-6 shadow-sm">
          <p className="text-sm text-gray-500">ID: {id}</p>
        </div>
      </main>
    </>
  );
}
