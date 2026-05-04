import { Queue } from "bullmq";
import { redis } from "@/lib/redis";

export const receiptQueue = new Queue("receipts", { connection: redis });
export const reminderQueue = new Queue("reminders", { connection: redis });
export const reportQueue = new Queue("reports", { connection: redis });
