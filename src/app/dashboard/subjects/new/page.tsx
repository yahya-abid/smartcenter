"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewSubjectPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    color: "#6366f1",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setError("");

    const res = await fetch("/api/subjects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);

      setError(
        typeof data?.error === "string"
          ? data.error
          : "Erreur lors de la création de la matière"
      );

      setLoading(false);
      return;
    }

    router.push("/dashboard/subjects");
    router.refresh();
  }

  return (
    <main className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Ajouter une matière</h1>
        <p className="mt-2 text-sm text-gray-500">
          Créez une nouvelle matière pour votre centre.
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
            Nom de la matière
          </label>
          <input
            required
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
            placeholder="Ex: Mathématiques"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Couleur
          </label>
          <input
            type="color"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="mt-1 h-10 w-20 rounded-md border"
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Création..." : "Créer la matière"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/dashboard/subjects")}
            className="rounded-md border px-4 py-2 text-gray-700 hover:bg-gray-50"
          >
            Annuler
          </button>
        </div>
      </form>
    </main>
  );
}