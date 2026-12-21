import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { connectDB } from "../lib/db";
import { Admin } from "../models/Admin";
import { Profile } from "../models/Profile";
import { DEFAULT_PROFILE } from "../lib/defaults";

for (const envFile of [".env.local", ".env"]) {
  const fullPath = path.resolve(process.cwd(), envFile);
  if (fs.existsSync(fullPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(fullPath);
  }
}

async function seed() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error(
      "Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables. Set them in .env.local before running seed."
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error("ADMIN_PASSWORD must be at least 8 characters long.");
    process.exit(1);
  }

  await connectDB();

  const existingAdmin = await Admin.findOne({ email });
  const passwordHash = await bcrypt.hash(password, 12);

  if (existingAdmin) {
    existingAdmin.passwordHash = passwordHash;
    await existingAdmin.save();
    console.log(`Updated admin credentials for ${email}`);
  } else {
    await Admin.create({ email, passwordHash });
    console.log(`Created single admin account for ${email}`);
  }

  const existingProfile = await Profile.findOne();
  if (!existingProfile) {
    await Profile.create({
      ...DEFAULT_PROFILE,
      contactEmail: process.env.CONTACT_EMAIL || email,
      socialLinks: {
        ...DEFAULT_PROFILE.socialLinks,
        email: process.env.CONTACT_EMAIL || email,
      },
    });
    console.log("Created default Rohit portfolio profile.");
  } else {
    if (!existingProfile.profileImage) {
      existingProfile.profileImage = DEFAULT_PROFILE.profileImage;
      await existingProfile.save();
      console.log("Updated existing profile with default profile image.");
    } else {
      console.log("Existing profile found; skipping default profile creation.");
    }
  }

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
