// Run ONCE:  node seedSuperadmin.js
// Creates the first superadmin (nobody above them can create it through the API).
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const userModel = require("./src/models/User");
const dns = require("dns");
dns.setServers([
    "1.1.1.1",
    "8.8.8.8"
]);


async function seed() {
  await mongoose.connect(process.env.MONGODB_URI); // change if your env name is different

  const email = "superadmin@sevasetu.com"; // change these
  const password = "ChangeMe123";          // change this before running

  const exists = await userModel.findOne({ email });
  if (exists) {
    console.log("Superadmin already exists");
  } else {
    await userModel.create({
      name: "Super Admin",
      email,
      password: await bcrypt.hash(password, 10),
      phone: "9999999999",
      role: "superadmin",
      status: "approved",
    });
    console.log("Superadmin created");
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});