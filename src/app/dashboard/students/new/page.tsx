"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewStudentPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(
        typeof data?.error === "string"
          ? data.error
          : "Erreur lors de la création de l’élève"
      );
      setLoading(false);
      return;
    }

    router.push("/dashboard/students");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Ajouter un élève</h1>
        <p className="text-gray-600">
          Créez un nouvel élève pour votre centre.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-xl space-y-4 rounded-xl border bg-white p-6"
      >
        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <input
          required
          placeholder="Prénom"
          className="w-full rounded border px-3 py-2"
          value={form.firstName}
          onChange={(e) =>
            setForm({ ...form, firstName: e.target.value })
          }
        />

        <input
          required
          placeholder="Nom"
          className="w-full rounded border px-3 py-2"
          value={form.lastName}
          onChange={(e) =>
            setForm({ ...form, lastName: e.target.value })
          }
        />

        <input
          placeholder="Téléphone"
          className="w-full rounded border px-3 py-2"
          value={form.phone}
          onChange={(e) =>
            setForm({ ...form, phone: e.target.value })
          }
        />

        <input
          type="email"
          placeholder="Email"
          className="w-full rounded border px-3 py-2"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="rounded bg-indigo-600 px-4 py-2 text-white"
          >
            {loading ? "Création..." : "Créer l’élève"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/dashboard/students")}
            className="rounded border px-4 py-2"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}