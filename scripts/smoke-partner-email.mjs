/**
 * Smoke-test partner email APIs using OWNER_TEST_EMAIL only (not partners).
 * Usage: OWNER_TEST_EMAIL=you@site.com node scripts/smoke-partner-email.mjs [baseUrl]
 */
const base = (process.argv[2] || process.env.SITE || "https://www.sipandbite.site").replace(/\/$/, "");
const to = process.env.OWNER_TEST_EMAIL || "michelleamfo2007@gmail.com";

async function post(path, body) {
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, text };
}

console.log(`Testing with ${to} (not partners)…\n`);

const receipt = await post("/api/send-partner-receipt-email", {
  email: to,
  name: "Michelle (test)",
  amount: 2200,
});
console.log("receipt", receipt.status, receipt.text);

const program = await post("/api/send-partner-program-email", {
  email: to,
  name: "Michelle (test)",
  subject: "Sip & Bite — test only",
  message: "This is a smoke test to michelleamfo2007@gmail.com. Ignore.",
});
console.log("program", program.status, program.text);