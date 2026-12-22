require("dotenv").config();

const bcrypt = require("bcrypt");
const db = require("../src/config/db");

async function resetAdminPassword() {
  try {
    const email = "admin@arsiuniversity.edu.et";

    // Choose a new strong password
    
    const password = process.env.ADMIN_PASSWORD;

if (!password) {
    throw new Error("ADMIN_PASSWORD is missing from .env");
}

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await db.promise().query(
      `UPDATE users
             SET password_hash = ?, role = 'admin'
             WHERE email = ?`,
      [passwordHash, email],
    );

    if (result.affectedRows === 0) {
      console.log("Administrator account not found.");
    } else {
      console.log("Administrator password updated successfully!");
    }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    db.end();
  }
}

resetAdminPassword();
