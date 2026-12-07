import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Load .env.local manually when running via tsx CLI
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

import { connectToDatabase } from "../src/lib/mongodb";
import { Product } from "../src/models/Product";
import { User } from "../src/models/User";

async function seed() {
  await connectToDatabase();
  console.log("Connected to MongoDB");

  // 1. Seed products from data/product.json
  const dataPath = path.resolve(process.cwd(), "data/product.json");
  const raw = fs.readFileSync(dataPath, "utf8");
  const products = JSON.parse(raw);

  const existingCount = await Product.countDocuments();
  if (existingCount === 0) {
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} products.`);
  } else {
    console.log(`Products already exist (${existingCount}), skipping product insert.`);
  }

  // 2. Seed admin user
  const adminEmail = "admin@shopnext.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("Admin@123", 10);
    await User.create({
      name: "Store Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
    });
    console.log("Created admin user: admin@shopnext.com / Admin@123");
  } else {
    console.log("Admin user already exists.");
  }

  // 3. Seed demo customer user
  const userEmail = "user@shopnext.com";
  const existingUser = await User.findOne({ email: userEmail });
  if (!existingUser) {
    const hashedPassword = await bcrypt.hash("User@123", 10);
    await User.create({
      name: "Demo Customer",
      email: userEmail,
      password: hashedPassword,
      role: "USER",
    });
    console.log("Created demo user: user@shopnext.com / User@123");
  } else {
    console.log("Demo user already exists.");
  }

  await mongoose.disconnect();
  console.log("Seed completed.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
