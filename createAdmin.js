/**
 * Run once to create your admin login:
 *   node scripts/createAdmin.js <username> <password>
 */
require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const Admin = require("../models/Admin");

async function run() {
  const [, , username, password] = process.argv;
  if (!username || !password) {
    console.log("الاستخدام: node scripts/createAdmin.js <username> <password>");
    process.exit(1);
  }

  await connectDB();

  const existing = await Admin.findOne({ username });
  if (existing) {
    console.log("⚠️  في أدمن بنفس الاسم ده بالفعل.");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await Admin.create({ username, passwordHash });

  console.log(`✅ تم إنشاء الأدمن "${username}" بنجاح.`);
  process.exit(0);
}

run();
