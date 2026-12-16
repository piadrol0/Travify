// Create or promote an administrator account.
// Usage: npm run admin:create -- --email you@example.com --name "Your Name"
// The password is read from ADMIN_PASSWORD or prompted interactively (input hidden is not
// supported by plain Node, so prefer the environment variable in shared terminals).
import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword, PASSWORD_MIN_LENGTH } from "../src/lib/password.js";

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const email = (arg("email") || process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const name = (arg("name") || process.env.ADMIN_NAME || "Travify Admin").trim();
if (!email) {
  console.error("Provide --email or set ADMIN_EMAIL.");
  process.exit(1);
}

let password = process.env.ADMIN_PASSWORD;
if (!password) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  password = await rl.question(`Password for ${email} (min ${PASSWORD_MIN_LENGTH} chars): `);
  rl.close();
}
if (!password || password.length < PASSWORD_MIN_LENGTH) {
  console.error(`Password must be at least ${PASSWORD_MIN_LENGTH} characters.`);
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
try {
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN", isActive: true, passwordHash },
    create: { email, name, role: "ADMIN", passwordHash },
  });
  await prisma.session.deleteMany({ where: { userId: user.id } });
  console.log(`Administrator ready: ${user.email}`);
} finally {
  await prisma.$disconnect();
}
