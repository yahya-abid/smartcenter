"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Subject = {
  id: string;
  name: string;
};

type Teacher = {
  id: string;
  firstName: string;
  lastName: string;
};

export default function NewGroupPage() {
  const router = useRouter();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  const [form, setForm] = useState({
    name: "",
    subjectId: "",
    teacherId: "",
    schedule: "",
    monthlyFee: "0",
    maxCapacity: "30",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      const [subjectsRes, teachersRes] = await Promise.all([
        fetch("/api/subjects"),
        fetch("/api/teachers"),
      ]);

      if (subjectsRes.ok) {
        const data = await subjectsRes.json();
        setSubjects(data);
      }

      if (teachersRes.ok) {
        const data = await teachersRes.json();
        setTeachers(data);
      }
    }

    loadData();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setError("");

    const payload = {
      name: form.name,
      subjectId: form.subjectId || undefined,
      teacherId: form.teacherId || undefined,
      schedule: form.schedule || undefined,
      monthlyFee: Number(form.monthlyFee),
      maxCapacity: Number(form.maxCapacity),
    };

    const res = await fetch("/api/groups", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);

      setError(
        typeof data?.error === "string"
          ? data.error
          : "Erreur lors de la création du groupe"
      );

      setLoading(false);
      return;
    }

    router.push("/dashboard/groups");
    router.refresh();
  }

  return (
    <main className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Créer un groupe</h1>
        <p className="mt-2 text-sm text-gray-500">
          Créez un groupe ou une classe pour votre centre.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-xl space-y-4 rounded-xl border bg-white p-6 shadow-sm"
      >
        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Nom du groupe
          </label>
          <input
            required
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
            placeholder="Ex: Python débutant"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Matière
          </label>
          <select
            value={form.subjectId}
            onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
          >
            <option value="">Aucune matière</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Professeur
          </label>
          <select
            value={form.teacherId}
            onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
          >
            <option value="">Aucun professeur</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.firstName} {teacher.lastName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Planning
          </label>
          <input
            type="text"
            value={form.schedule}
            onChange={(e) => setForm({ ...form, schedule: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
            placeholder="Ex: Samedi 10:00 - 12:00"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Prix mensuel
          </label>
          <input
            type="number"
            value={form.monthlyFee}
            onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
            placeholder="Ex: 200"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Capacité maximale
          </label>
          <input
            type="number"
            value={form.maxCapacity}
            onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
            placeholder="Ex: 30"
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Création..." : "Créer le groupe"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/dashboard/groups")}
            className="rounded-md border px-4 py-2 text-gray-700 hover:bg-gray-50"
          >
            Annuler
          </button>
        </div>
      </form>
    </main>
  );
}