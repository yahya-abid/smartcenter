import { Worker, Job } from "bullmq";
import { redis } from "@/lib/redis";
import { prisma } from "@/lib/prisma";

interface ReminderJobData {
  centerId: string;
  month: number;
  year: number;
}

export const reminderWorker = new Worker<ReminderJobData>(
  "reminders",
  async (job: Job<ReminderJobData>) => {
    const { centerId, month, year } = job.data;

    const latePayments = await prisma.payment.findMany({
      where: { centerId, month, year, status: "PENDING" },
      include: { student: true },
    });

    for (const payment of latePayments) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "LATE" },
      });
      console.log(
        `Reminder: ${payment.student.firstName} ${payment.student.lastName} — ${month}/${year}`
      );
    }
  },
  { connection: redis }
);
