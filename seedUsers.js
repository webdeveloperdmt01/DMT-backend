require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./src/models/users");

const MONGO_URI = process.env.MONGO_URI;

const seed = async () => {
  await mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  const users = [
    {
      email: "admindmt2025@gmail.com",
      password: "Developer@dmt%2025",
      role: "admin",
    },
    {
      email: "superadmindmt2025@gmail.com",
      password: "Developer@dmt%2025",
      role: "superadmin",
    },
  ];

  for (const userData of users) {
    const existing = await User.findOne({ email: userData.email });
    if (!existing) {
      const newUser = new User(userData);
      await newUser.save();
      console.log(`${userData.role} created: ${userData.email}`);
    } else {
      console.log(`${userData.role} already exists: ${userData.email}`);
    }
  }

  mongoose.disconnect();
};

seed().catch((err) => {
  console.error("Seeding error:", err);
});
