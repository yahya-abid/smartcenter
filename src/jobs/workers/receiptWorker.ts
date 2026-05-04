import { Worker, Job } from "bullmq";
import { redis } from "@/lib/redis";
import { prisma } from "@/lib/prisma";

interface ReceiptJobData {
  paymentId: string;
  centerId: string;
}

export const receiptWorker = new Worker<ReceiptJobData>(
  "receipts",
  async (job: Job<ReceiptJobData>) => {
    const { paymentId, centerId } = job.data;

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: { student: true, center: true },
    });

    if (!payment) throw new Error(`Payment ${paymentId} not found`);

    const receiptNumber = `REC-${Date.now()}`;

    await prisma.receipt.create({
      data: {
        centerId,
        paymentId,
        number: receiptNumber,
      },
    });

    console.log(`Receipt ${receiptNumber} generated for payment ${paymentId}`);
  },
  { connection: redis }
);
