"use server";

import bcrypt from "bcrypt";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/session";
import { AdminUser } from "@/cms/server/models";
import { clientIp, currentUser, rateLimit } from "@/cms/server/auth";
import { ensureSeed, logActivity } from "@/cms/server/store";

const fail = (message: string) => ({ errors: { message: [message] } });
// Compared against when the username is unknown, so timing does not reveal which usernames exist
const DUMMY = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO7ZbYy1b8l1tYx1p1mYx3n0Yv9eHkq5W";

export async function login(_prev: unknown, formdata: FormData) {
  const username = String(formdata.get("username") ?? "").trim().toLowerCase().slice(0, 60);
  const password = String(formdata.get("password") ?? "").slice(0, 200);
  if (!process.env.SESSION_SECRET) return fail("Admin login is not set up yet. Run: npm run admin:create");

  await connectDB();
  const ip = await clientIp();
  if (!(await rateLimit("login", ip, 20, 900)) || !(await rateLimit("login-user", ip + username, 8, 900))) {
    return fail("Too many attempts. Please wait 15 minutes and try again.");
  }

  await adoptEnvAdmin(username, password);
  const user = await AdminUser.findOne({ username }).select("+passwordHash");
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY);
  if (!user || !ok || !user.active) return fail("Invalid Credentials. Please try again.");

  user.lastLogin = new Date();
  await user.save();
  await createSession(String(user._id), user.tokenVersion);
  await ensureSeed();
  await logActivity(user.name || user.username, "signed in", "session", user.username);
  redirect("/admin/dashboard");
}

/** The original single login (ADMIN_USER / HASHED_PASSWORD) becomes the first Super Admin. */
async function adoptEnvAdmin(username: string, password: string) {
  const { ADMIN_USER, HASHED_PASSWORD } = process.env;
  if (!ADMIN_USER || !HASHED_PASSWORD || username !== ADMIN_USER.toLowerCase()) return;
  if (await AdminUser.estimatedDocumentCount()) return;
  const passwordHash = "$2b$12$" + HASHED_PASSWORD;
  if (await bcrypt.compare(password, passwordHash)) {
    await AdminUser.create({ username, name: ADMIN_USER, passwordHash, role: "superadmin" });
  }
}

export async function logout() {
  const user = await currentUser();
  if (user) await logActivity(user, "signed out", "session", user.username);
  await deleteSession();
  redirect("/login");
}
