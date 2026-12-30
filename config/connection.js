require("dotenv").config({ quiet: true });
const mysql = require("mysql2/promise");

const settings = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 5,
};

if (process.env.DB_SSL === "true") {
  // Hosted databases need an encrypted connection.
  settings.ssl = { minVersion: "TLSv1.2", rejectUnauthorized: true };
} else if (["127.0.0.1", "localhost"].includes(process.env.DB_HOST)) {
  // Only safe because the database is on this computer.
  settings.allowPublicKeyRetrieval = true;
}

// A pool reconnects by itself, so one dropped connection can't stop the app.
module.exports = mysql.createPool(settings);
