"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Student = {
  id: string;
  firstName: string;
  lastName: string;
};

export default function NewPaymentPage() {
  const router = useRouter();

  const now = new Date();

  const [students, setStudents] = useState<Student[]>([]);

  const [form, setForm] = useState({
    studentId: "",
    amount: "",
    month: String(now.getMonth() + 1),
    year: String(now.getFullYear()),
    method: "CASH",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStudents() {
      const res = await fetch("/api/students");

      if (res.ok) {
        const data = await res.json();
        setStudents(data);
      }
    }

    loadStudents();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setError("");

    const payload = {
      studentId: form.studentId,
      amount: Number(form.amount),
      month: Number(form.month),
      year: Number(form.year),
      method: form.method,
      notes: form.notes || undefined,
    };

    const res = await fetch("/api/payments", {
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
          : "Erreur lors de l’enregistrement du paiement"
      );

      setLoading(false);
      return;
    }

    router.push("/dashboard/payments");
    router.refresh();
  }

  return (
    <main className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Enregistrer un paiement
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Ajoutez un paiement mensuel pour un élève.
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
            Élève
          </label>
          <select
            required
            value={form.studentId}
            onChange={(e) => setForm({ ...form, studentId: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
          >
            <option value="">Sélectionner un élève</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.firstName} {student.lastName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Montant
          </label>
          <input
            required
            type="number"
            min="1"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
            placeholder="Ex: 200"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Mois
            </label>
            <select
              value={form.month}
              onChange={(e) => setForm({ ...form, month: e.target.value })}
              className="mt-1 w-full rounded-md border px-3 py-2"
            >
              {Array.from({ length: 12 }).map((_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Année
            </label>
            <input
              required
              type="number"
              min="2020"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className="mt-1 w-full rounded-md border px-3 py-2"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Méthode
          </label>
          <select
            value={form.method}
            onChange={(e) => setForm({ ...form, method: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
          >
            <option value="CASH">Espèces</option>
            <option value="BANK_TRANSFER">Virement bancaire</option>
            <option value="CHECK">Chèque</option>
            <option value="ONLINE">En ligne</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Notes
          </label>
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
            placeholder="Note optionnelle"
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Enregistrement..." : "Enregistrer le paiement"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/dashboard/payments")}
            className="rounded-md border px-4 py-2 text-gray-700 hover:bg-gray-50"
          >
            Annuler
          </button>
        </div>
      </form>
    </main>
  );
}