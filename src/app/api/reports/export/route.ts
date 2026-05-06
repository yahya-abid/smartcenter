import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import ExcelJS from "exceljs";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export const runtime = "nodejs";

type ReportType = "financial" | "attendance" | "students";
type ExportFormat = "pdf" | "xlsx";

async function getCenterId(userId: string) {
  const membership = await prisma.centerUser.findFirst({
    where: {
      clerkUserId: userId,
    },
    select: {
      centerId: true,
    },
  });

  return membership?.centerId ?? null;
}

function getReportTitle(report: ReportType) {
  if (report === "financial") return "Rapport financier";
  if (report === "attendance") return "Rapport de présence";
  return "Rapport des élèves";
}

async function getReportRows(centerId: string, report: ReportType) {
  if (report === "financial") {
    const payments = await prisma.payment.findMany({
      where: {
        centerId,
      },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return {
      columns: [
        "Élève",
        "Mois",
        "Année",
        "Montant",
        "Méthode",
        "Statut",
        "Payé le",
      ],
      rows: payments.map((payment) => [
        `${payment.student.firstName} ${payment.student.lastName}`,
        payment.month,
        payment.year,
        `${payment.amount} MAD`,
        payment.method,
        payment.status,
        payment.paidAt
          ? new Date(payment.paidAt).toLocaleDateString("fr-FR")
          : "-",
      ]),
    };
  }

  if (report === "attendance") {
    const attendances = await prisma.attendance.findMany({
      where: {
        centerId,
      },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        group: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        date: "desc",
      },
    });

    return {
      columns: ["Élève", "Groupe", "Date", "Statut", "Notes"],
      rows: attendances.map((attendance) => [
        `${attendance.student.firstName} ${attendance.student.lastName}`,
        attendance.group.name,
        new Date(attendance.date).toLocaleDateString("fr-FR"),
        attendance.status,
        attendance.notes ?? "-",
      ]),
    };
  }

  const students = await prisma.student.findMany({
    where: {
      centerId,
      isActive: true,
    },
    include: {
      payments: true,
      enrollments: {
        include: {
          group: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return {
    columns: [
      "Nom",
      "Email",
      "Téléphone",
      "Parent",
      "Groupes",
      "Paiements",
      "Total payé",
      "Statut",
    ],
    rows: students.map((student) => {
      const totalPaid = student.payments
        .filter((payment) => payment.status === "PAID")
        .reduce((sum, payment) => sum + payment.amount, 0);

      const groups = student.enrollments
        .filter((enrollment) => enrollment.isActive)
        .map((enrollment) => enrollment.group.name)
        .join(", ");

      return [
        `${student.firstName} ${student.lastName}`,
        student.email ?? "-",
        student.phone ?? "-",
        student.parentName ?? "-",
        groups || "-",
        student.payments.length,
        `${totalPaid} MAD`,
        student.isActive ? "Actif" : "Inactif",
      ];
    }),
  };
}

async function generateExcel(
  title: string,
  columns: string[],
  rows: unknown[][]
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(title);

  worksheet.addRow([title]);
  worksheet.addRow([]);
  worksheet.addRow(columns);

  rows.forEach((row) => {
    worksheet.addRow(row);
  });

  worksheet.getRow(1).font = {
    bold: true,
    size: 16,
  };

  worksheet.getRow(3).font = {
    bold: true,
  };

  worksheet.columns.forEach((column) => {
    column.width = 22;
  });

  const buffer = await workbook.xlsx.writeBuffer();

  return Buffer.from(buffer as ArrayBuffer);
}

async function generatePdf(
  title: string,
  columns: string[],
  rows: unknown[][]
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { height } = page.getSize();

  let y = height - 50;

  function addText(
    text: string,
    x: number,
    size = 10,
    bold = false,
    color = rgb(0, 0, 0)
  ) {
    if (y < 60) {
      page = pdfDoc.addPage([595.28, 841.89]);
      y = height - 50;
    }

    page.drawText(text, {
      x,
      y,
      size,
      font: bold ? boldFont : font,
      color,
    });

    y -= size + 8;
  }

  addText(title, 50, 18, true, rgb(0.1, 0.1, 0.1));
  addText(
    `Généré le ${new Date().toLocaleDateString("fr-FR")}`,
    50,
    10,
    false,
    rgb(0.4, 0.4, 0.4)
  );

  y -= 15;

  if (rows.length === 0) {
    addText("Aucune donnée disponible.", 50, 11);
  } else {
    rows.forEach((row, index) => {
      addText(`${index + 1}.`, 50, 12, true);

      columns.forEach((column, columnIndex) => {
        const value = row[columnIndex] ?? "-";
        const line = `${column}: ${String(value)}`;

        addText(line.slice(0, 95), 70, 10);
      });

      y -= 8;
    });
  }

  return pdfDoc.save();
}


export async function GET(req: NextRequest) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const centerId = await getCenterId(userId);

  if (!centerId) {
    return NextResponse.json({ error: "No center found" }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);

  const report = searchParams.get("report") as ReportType | null;
  const format = searchParams.get("format") as ExportFormat | null;

  if (!report || !["financial", "attendance", "students"].includes(report)) {
    return NextResponse.json(
      { error: "Invalid report type" },
      { status: 400 }
    );
  }

  if (!format || !["pdf", "xlsx"].includes(format)) {
    return NextResponse.json(
      { error: "Invalid export format" },
      { status: 400 }
    );
  }

  const title = getReportTitle(report);
  const { columns, rows } = await getReportRows(centerId, report);

  if (format === "xlsx") {
    const buffer = await generateExcel(title, columns, rows);

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${report}-report.xlsx"`,
      },
    });
  }

  const pdfBytes = await generatePdf(title, columns, rows);

const pdfArrayBuffer = pdfBytes.buffer.slice(
  pdfBytes.byteOffset,
  pdfBytes.byteOffset + pdfBytes.byteLength
) as ArrayBuffer;

return new Response(pdfArrayBuffer, {
  headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${report}-report.pdf"`,
  },
});
}
