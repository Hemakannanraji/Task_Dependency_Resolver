import cron from "node-cron";
import Task from "../models/Task.js";
import createTransporter from "./mailer.js";

const startReminderScheduler = () => {
  const hour = Number(process.env.REMINDER_HOUR || 8);
  const minute = Number(process.env.REMINDER_MINUTE || 0);
  const tz = process.env.REMINDER_TZ || "Asia/Kolkata";

  const schedule = `${minute} ${hour} * * *`;
  const transporter = createTransporter();
  if (!transporter) return;

  cron.schedule(
    schedule,
    async () => {
      try {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);
        const start = new Date(
          tomorrow.getFullYear(),
          tomorrow.getMonth(),
          tomorrow.getDate()
        );
        const end = new Date(
          tomorrow.getFullYear(),
          tomorrow.getMonth(),
          tomorrow.getDate() + 1
        );

        const tasks = await Task.find({
          dueDate: { $gte: start, $lt: end },
          status: { $ne: "Completed" },
        }).populate("assignedTo", "name email");

        const byUser = new Map();
        tasks.forEach((task) => {
          const user = task.assignedTo;
          if (!user?.email) return;
          const list = byUser.get(user.email) || { user, tasks: [] };
          list.tasks.push(task);
          byUser.set(user.email, list);
        });

        const from = process.env.SMTP_FROM || process.env.SMTP_USER;
        const sendPromises = [];
        byUser.forEach((group) => {
          const lines = group.tasks
            .map((t, idx) => `${idx + 1}. ${t.title}`)
            .join("\n");
          const text = `Hello ${group.user.name},\n\nYou have ${
            group.tasks.length
          } task(s) due tomorrow:\n${lines}\n\nPlease review them in Smart Task Resolver.`;

          sendPromises.push(
            transporter.sendMail({
              from,
              to: group.user.email,
              subject: "Task reminder: due tomorrow",
              text,
            })
          );
        });

        await Promise.all(sendPromises);
        console.log("Reminder emails sent:", sendPromises.length);
      } catch (error) {
        console.error("Reminder scheduler error:", error.message);
      }
    },
    { timezone: tz }
  );
};

export default startReminderScheduler;
