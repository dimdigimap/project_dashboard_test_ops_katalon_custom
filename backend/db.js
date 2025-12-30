// backend/db.js
import pkg from "pg";
const { Pool } = pkg;

// bikin pool connection
const pool = new Pool({
  user: process.env.PGUSER || "postgres",
  host: process.env.PGHOST || "localhost",
  database: process.env.PGDATABASE || "qa_reports",
  password: process.env.PGPASSWORD || "your_password",
  port: process.env.PGPORT || 5431,
});

// optional: test koneksi saat startup
pool.connect()
  .then(client => {
    console.log("✅ Connected to PostgreSQL");
    client.release();
  })
  .catch(err => console.error("❌ DB connection error", err.stack));

export default pool;
