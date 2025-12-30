// backend/server.js
import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { parseString } from "xml2js";
//import pool from "./db.js";   // import koneksi


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

/*
// contoh endpoint test DB
app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({ status: "ok", dbTime: result.rows[0].now });
  } catch (err) {
    console.error("DB error:", err);
    res.status(500).json({ error: "DB connection failed" });
  }
});
*/
/*
async function saveToDb(parsedData, qaName, projectName) {
  for (const suite of parsedData.suites) {
    // Insert ke test_runs
    const runResult = await pool.query(
      `INSERT INTO test_runs 
      (suite_name, project_name, qa_name, total, failures, errors, skipped, time, timestamp, hostname) 
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
      [
        suite.summary.name,
        projectName,
        qaName,
        suite.summary.tests,
        suite.summary.failures,
        suite.summary.errors,
        suite.summary.skipped,
        suite.summary.time,
        suite.summary.timestamp,
        suite.summary.hostname,
      ]
    );

    const runId = runResult.rows[0].id;

    // Insert ke test_cases
    for (const tc of suite.testcases) {
      await pool.query(
        `INSERT INTO test_cases 
        (run_id, name, classname, time, status, failure_message, failure_details, error_message, error_details, skipped_message, system_out, system_err)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
        [
          runId,
          tc.name,
          tc.classname,
          tc.time,
          tc.status,
          tc.failure?.message || null,
          tc.failure?.details || null,
          tc.error?.message || null,
          tc.error?.details || null,
          tc.skipped?.message || null,
          tc.systemOut,
          tc.systemErr,
        ]
      );
    }
  }
}

// Endpoint upload xml → parse + insert ke DB
app.post("/api/upload-result", (req, res) => {
  const { xmlFile, qaName, projectName } = req.body;

  if (!xmlFile) return res.status(400).json({ error: "xmlFile path required" });

  fs.readFile(xmlFile, "utf-8", async (err, data) => {
    if (err) return res.status(500).json({ error: "Error reading XML file" });

    parseString(data, { explicitArray: false }, async (err, result) => {
      if (err) return res.status(500).json({ error: "Error parsing XML" });

      const root = result.testsuite || result.testsuites;
      if (!root) return res.status(400).json({ error: "Invalid JUnit XML" });

      const suites = Array.isArray(root.testsuite) ? root.testsuite : [root];
      const parsedData = { suites: suites.map((s) => ({
        summary: s.$,
        testcases: (Array.isArray(s.testcase) ? s.testcase : [s.testcase]).map((tc) => ({
          ...tc.$,
          status: tc.failure ? "FAILED" : tc.error ? "ERROR" : tc.skipped ? "SKIPPED" : "PASSED",
          failure: tc.failure ? { message: tc.failure.$?.message, details: tc.failure._ } : null,
          error: tc.error ? { message: tc.error.$?.message, details: tc.error._ } : null,
          skipped: tc.skipped ? { message: tc.skipped.$?.message } : null,
          systemOut: tc["system-out"] || null,
          systemErr: tc["system-err"] || null,
        }))
      })) };

      try {
        await saveToDb(parsedData, qaName, projectName);
        res.json({ success: true, message: "Results saved to DB" });
      } catch (dbErr) {
        console.error("DB insert error:", dbErr);
        res.status(500).json({ error: "Failed to save results" });
      }
    });
  });
});

// Endpoint read data from DB (frontend query ini)
app.get("/api/test-results", async (req, res) => {
  const result = await pool.query("SELECT * FROM test_runs");
  res.json(result.rows);
});
*/
/////////////////////ini kalo mau ambil dari folder report bukan dari table db\\\\\\\\\\\\\\\\\\\\\\\

const reportsDir = path.join(__dirname, "reports");

// helper untuk parse file junit xml jadi json lengkap
function parseJUnit(xmlFile) {
  return new Promise((resolve, reject) => {
    fs.readFile(xmlFile, "utf-8", (err, data) => {
      if (err) return reject(err);

      parseString(data, { explicitArray: false, preserveChildrenOrder: true }, (err, result) => {
        if (err) return reject(err);

        // Ambil root <testsuites> atau <testsuite>
        const root = result.testsuites || result.testsuite;
        if (!root) return resolve(null);

        // Normalize ke bentuk array suite
        const suites = Array.isArray(root.testsuite)
          ? root.testsuite
          : [root.testsuite || root];

        const parsedSuites = suites.map((suite) => {
          const props =
            suite.properties && suite.properties.property
              ? (Array.isArray(suite.properties.property)
                  ? suite.properties.property
                  : [suite.properties.property]
                )
                .filter((p) => {
                // Filter out unwanted properties
                const excludeProps = ['logFolder', 'logFiles', 'attachments'];
                return !excludeProps.includes(p.$.name);
                })
                .map((p) => ({ name: p.$.name, value: p.$.value }))
              : [];

          const cases = suite.testcase
            ? (Array.isArray(suite.testcase) ? suite.testcase : [suite.testcase]).map((tc) => ({
                name: tc.$.name,
                classname: tc.$.classname,
                time: tc.$.time,
                status: tc.$.status || (tc.failure ? "FAILED" : tc.error ? "ERROR" : tc.skipped ? "SKIPPED" : "PASSED"),
                failure: tc.failure
                  ? { type: tc.failure.$?.type, message: tc.failure.$?.message, details: tc.failure._ }
                  : null,
                error: tc.error
                  ? { type: tc.error.$?.type, message: tc.error.$?.message, details: tc.error._ }
                  : null,
                skipped: tc.skipped ? { message: tc.skipped.$?.message } : null,
                systemOut: tc["system-out"] || null,
                systemErr: tc["system-err"] || null,
              }))
            : [];

          return {
            summary: {
              name: suite.$?.name,
              id: suite.$?.id,
              tests: suite.$?.tests,
              failures: suite.$?.failures,
              errors: suite.$?.errors,
              skipped: suite.$?.skipped,
              time: suite.$?.time,
              timestamp: suite.$?.timestamp,
              hostname: suite.$?.hostname,
            },
            properties: props,
            testcases: cases,
            systemOut: suite["system-out"] || null,
            systemErr: suite["system-err"] || null,
          };
        });

        resolve({
          file: path.basename(xmlFile),
          suites: parsedSuites,
        });
      });
    });
  });
}

// Endpoint API
app.get("/api/test-results", async (req, res) => {
  try {
    if (!fs.existsSync(reportsDir)) {
      return res.status(404).json({ error: "Reports folder not found" });
    }

    const files = fs.readdirSync(reportsDir).filter((f) => f.endsWith(".xml"));
    const results = [];

    for (const file of files) {
      try {
        const data = await parseJUnit(path.join(reportsDir, file));
        if (data) results.push(data);
      } catch (err) {
        console.error(`❌ Gagal parse ${file}:`, err.message);
      }
    }

    res.json(results);
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Failed to load test results" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Backend API running at http://localhost:${PORT}`);
});
