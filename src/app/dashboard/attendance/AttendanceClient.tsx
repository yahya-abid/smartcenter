"use client";

import { useEffect, useMemo, useState } from "react";

type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";

type Enrollment = {
  id: string;
  studentId: string;
  student: {
    id: string;
    firstName: string;
    lastName: string;
  };
};

type Group = {
  id: string;
  name: string;
  enrollments: Enrollment[];
};

type AttendanceRecord = {
  studentId: string;
  status: AttendanceStatus;
};

const STATUS_LABELS: Record<AttendanceStatus, string> = {
  PRESENT: "Présent",
  ABSENT: "Absent",
  LATE: "Retard",
  EXCUSED: "Excusé",
};

export default function AttendanceClient() {
  const today = new Date().toISOString().slice(0, 10);

  const [groups, setGroups] = useState<Group[]>([]);
  const [groupId, setGroupId] = useState("");
  const [date, setDate] = useState(today);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedGroup = useMemo(() => {
    return groups.find((group) => group.id === groupId) ?? null;
  }, [groups, groupId]);

  useEffect(() => {
    async function loadGroups() {
      const res = await fetch("/api/groups");

      if (res.ok) {
        const data = await res.json();
        setGroups(data);
      }
    }

    loadGroups();
  }, []);

  useEffect(() => {
    async function loadAttendance() {
      if (!selectedGroup) {
        setRecords([]);
        return;
      }

      setLoading(true);

      const res = await fetch(
        `/api/attendance?groupId=${selectedGroup.id}&date=${date}`
      );

      const existing = res.ok ? await res.json() : [];

      const existingByStudentId = new Map<string, AttendanceStatus>(
        existing.map((item: { studentId: string; status: AttendanceStatus }) => [
          item.studentId,
          item.status,
        ])
      );

      const initialRecords = selectedGroup.enrollments.map((enrollment) => ({
        studentId: enrollment.student.id,
        status: existingByStudentId.get(enrollment.student.id) ?? "PRESENT",
      }));

      setRecords(initialRecords);
      setLoading(false);
    }

    loadAttendance();
  }, [selectedGroup, date]);

  function updateStatus(studentId: string, status: AttendanceStatus) {
    setRecords((currentRecords) =>
      currentRecords.map((record) =>
        record.studentId === studentId ? { ...record, status } : record
      )
    );
  }

  async function handleSubmit() {
    if (!groupId) return;

    setSaving(true);

    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        groupId,
        date,
        records,
      }),
    });

    setSaving(false);

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(
        typeof data?.error === "string"
          ? data.error
          : "Erreur lors de l’enregistrement de la présence"
      );
      return;
    }

    alert("Présence enregistrée avec succès");
  }

  return (
    <main className="p-6">
      <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm text-gray-500">
            Enregistrez et suivez la présence des élèves.
          </p>
        </div>

        <div className="flex gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600">
              Groupe
            </label>
            <select
              value={groupId}
              onChange={(event) => setGroupId(event.target.value)}
              className="mt-1 rounded-md border px-3 py-2 text-sm"
            >
              <option value="">Sélectionner un groupe</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="mt-1 rounded-md border px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {!selectedGroup ? (
        <div className="bg-white border rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500 text-sm">
            Sélectionnez un groupe pour commencer.
          </p>
        </div>
      ) : selectedGroup.enrollments.length === 0 ? (
        <div className="bg-white border rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500 text-sm">
            Aucun élève inscrit dans ce groupe.
          </p>
          <p className="mt-2 text-xs text-gray-400">
            Vous devrez inscrire des élèves dans ce groupe avant de prendre la
            présence.
          </p>
        </div>
      ) : (
        <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
          <div className="border-b p-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">
                {selectedGroup.name}
              </h2>
              <p className="text-sm text-gray-500">{date}</p>
            </div>

            <button
              onClick={handleSubmit}
              disabled={saving || loading}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Enregistrement..." : "Enregistrer la présence"}
            </button>
          </div>

          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-4 font-medium">Élève</th>
                <th className="text-left p-4 font-medium">Statut</th>
              </tr>
            </thead>

            <tbody>
              {selectedGroup.enrollments.map((enrollment) => {
                const record = records.find(
                  (item) => item.studentId === enrollment.student.id
                );

                return (
                  <tr key={enrollment.id} className="border-b last:border-0">
                    <td className="p-4">
                      {enrollment.student.firstName}{" "}
                      {enrollment.student.lastName}
                    </td>

                    <td className="p-4">
                      <select
                        value={record?.status ?? "PRESENT"}
                        onChange={(event) =>
                          updateStatus(
                            enrollment.student.id,
                            event.target.value as AttendanceStatus
                          )
                        }
                        className="rounded-md border px-3 py-2"
                      >
                        {Object.entries(STATUS_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}