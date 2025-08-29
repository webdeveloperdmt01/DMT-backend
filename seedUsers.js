require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./src/models/User");

const users = [
  {
    name: "Super Admin",
    email: "buisnessanand4957@gmail.com",
    password: process.env.SUPERADMIN_PASS,
    role: "superadmin",
  },
  {
    name: "Admin",
    email: "admin@dmt.com",
    password: process.env.ADMIN_PASS,
    role: "admin",
  },
  {
    name: "SEO Executive",
    email: "seo@dmt.com",
    password: process.env.SEO_PASS,
    role: "seo",
  },
  {
    name: "Sales Executive",
    email: "sales@dmt.com",
    password: process.env.SALES_PASS,
    role: "sales",
  },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected...");

    await User.deleteMany();

    for (let u of users) {
      const hashedPassword = await bcrypt.hash(u.password, 10);
      await User.create({
        name: u.name,
        email: u.email,
        password: hashedPassword,
        role: u.role,
      });
    }

    console.log("Users seeded successfully!");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
