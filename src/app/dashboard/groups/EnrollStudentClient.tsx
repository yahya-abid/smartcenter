"use client";

import { useEffect, useState } from "react";

type Student = {
  id: string;
  firstName: string;
  lastName: string;
};

export default function EnrollStudentClient({
  groupId,
}: {
  groupId: string;
}) {
  const [students, setStudents] = useState<Student[]>([]);
  const [studentId, setStudentId] = useState("");
  const [loading, setLoading] = useState(false);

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

  async function handleEnroll() {
    if (!studentId) {
      alert("Veuillez sélectionner un élève");
      return;
    }

    setLoading(true);

    const res = await fetch("/api/enrollments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        studentId,
        groupId,
      }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(
        typeof data?.error === "string"
          ? data.error
          : "Erreur lors de l’inscription de l’élève"
      );
      return;
    }

    window.location.reload();
  }

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end">
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700">
          Élève
        </label>

        <select
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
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

      <button
        type="button"
        onClick={handleEnroll}
        disabled={loading}
        className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? "Ajout..." : "Ajouter au groupe"}
      </button>
    </div>
  );
}