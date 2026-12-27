// Creates (or resets) a Super Admin account:  npm run admin:create
import { randomBytes } from "crypto";
import fs from "fs";
import readline from "readline/promises";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

const file = ".env.local";
if (fs.existsSync(file)) process.loadEnvFile(file);
if (!process.env.MONGODB_URI) { console.error("MONGODB_URI is missing in .env.local"); process.exit(1); }

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const username = (await rl.question("Username: ")).trim().toLowerCase();
const password = await rl.question("Password (10+ characters): ");
rl.close();
if (!/^[a-z0-9._-]{3,60}$/.test(username)) { console.error("Username: use 3 or more letters, numbers, dots or dashes."); process.exit(1); }
if (password.length < 10 || Buffer.byteLength(password) > 72) { console.error("Password must be 10 to 72 characters."); process.exit(1); }

if (!process.env.SESSION_SECRET) {
  const line = 'SESSION_SECRET="' + randomBytes(48).toString("hex") + '"';
  const env = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  const row = /^SESSION_SECRET\s*=.*$/m;
  fs.writeFileSync(file, row.test(env) ? env.replace(row, line) : env + "\n" + line + "\n");
  console.log("Created a new SESSION_SECRET in .env.local");
}

await mongoose.connect(process.env.MONGODB_URI);
const now = new Date();
await mongoose.connection.collection("adminusers").updateOne({ username }, {
  $set: { passwordHash: await bcrypt.hash(password, 12), role: "superadmin", active: true, updatedAt: now },
  $inc: { tokenVersion: 1 },
  $setOnInsert: { name: username, email: "", createdAt: now },
}, { upsert: true });
await mongoose.disconnect();
console.log('Done. Sign in at /login as "' + username + '".');
