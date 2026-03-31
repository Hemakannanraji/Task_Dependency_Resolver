import bcrypt from "bcryptjs";
import User from "../models/User.js";

const ensureAdminUser = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn("Admin seed skipped: ADMIN_EMAIL or ADMIN_PASSWORD not set.");
    return;
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    if (existing.role !== "Admin") {
      existing.role = "Admin";
      await existing.save();
    }
    return;
  }

  const hashed = await bcrypt.hash(password, 10);
  await User.create({
    name: "Admin",
    email: normalizedEmail,
    password: hashed,
    role: "Admin",
  });
  console.log("Admin user created:", normalizedEmail);
};

export default ensureAdminUser;
