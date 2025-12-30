// backend/utils/parseJUnit.js
import fs from "fs";
import { parseString } from "xml2js";

/**
 * Parse JUnit XML ke JSON
 * @param {string} xmlPath - path ke file junit-report.xml
 * @returns {Promise<Array>} - list test results
 */
export function parseJUnit(xmlPath) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(xmlPath)) {
      return reject(new Error("JUnit report file not found"));
    }

    fs.readFile(xmlPath, "utf-8", (err, data) => {
      if (err) {
        return reject(new Error("Failed to read JUnit file"));
      }

      parseString(data, (err, result) => {
        if (err) {
          return reject(new Error("Failed to parse JUnit XML"));
        }

        try {
          const testCases = result.testsuite.testcase || [];
          const testResults = testCases.map((tc) => {
            const name = tc.$.name;
            const classname = tc.$.classname;
            const duration = parseFloat(tc.$.time);
            const status = tc.failure
              ? "FAILED"
              : tc.error
              ? "ERROR"
              : "PASSED";

            return {
              name,
              classname,
              duration,
              status,
            };
          });

          resolve(testResults);
        } catch (e) {
          reject(new Error("Unexpected JUnit XML structure"));
        }
      });
    });
  });
}
