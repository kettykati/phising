import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

function checkPhishing(url) {
  const result = { safe: true, reasons: [], vulnerabilities: [] };

  if (!url.startsWith("https://")) {
    result.safe = false;
    result.reasons.push("URL is not using HTTPS (unencrypted transport).");
    result.vulnerabilities.push(
      "Data in transit can be intercepted (Man-in-the-Middle)."
    );
  } else {
    result.reasons.push("Uses HTTPS (encrypted transport).");
  }
  if (url.includes("@")) {
    result.safe = false;
    result.reasons.push("Contains '@' symbol which can hide true destination.");
    result.vulnerabilities.push("User may be redirected to unexpected domain.");
  }
  if (url.match(/\d{1,3}(\.\d{1,3}){3}/)) {
    result.safe = false;
    result.reasons.push("Uses raw IP address instead of domain.");
    result.vulnerabilities.push(
      "IP-based links often used in phishing to avoid domain checks."
    );
  }
  if (url.length > 100) {
    result.safe = false;
    result.reasons.push("Very long URL — likely obfuscated.");
    result.vulnerabilities.push(
      "Obfuscation makes it hard to spot malicious domains."
    );
  }
  if (
    url.toLowerCase().includes("login") ||
    url.toLowerCase().includes("verify") ||
    url.toLowerCase().includes("secure")
  ) {
    result.safe = false;
    result.reasons.push("Contains sensitive keywords (login/verify/secure).");
    result.vulnerabilities.push(
      "May attempt credential harvesting via fake login forms."
    );
  }
  if (url.includes("xn--")) {
    result.safe = false;
    result.reasons.push(
      "Contains punycode (xn--) — possible homograph attack."
    );
    result.vulnerabilities.push(
      "Looks visually similar to legitimate domains using unicode tricks."
    );
  }
  if ((url.match(/\./g) || []).length > 4) {
    result.safe = false;
    result.reasons.push("Many subdomains (more than 4 dots) — suspicious.");
    result.vulnerabilities.push("Subdomain trickery to mimic trusted domains.");
  }

  result.suggestions = [];
  if (!result.safe) {
    result.suggestions.push("Do not enter credentials on this site.");
    result.suggestions.push(
      "Open the domain in a new tab manually (type domain) to verify."
    );
    result.suggestions.push(
      "Contact the organization using official contacts before trusting."
    );
  } else {
    result.suggestions.push(
      "Still verify sender and avoid entering credentials on unknown pages."
    );
  }

  return result;
}

app.post("/api/check", (req, res) => {
  const { url } = req.body || {};
  if (!url) return res.status(400).json({ error: "No URL provided" });
  const analysis = checkPhishing(url.trim());
  analysis.input_url = url;
  res.json(analysis);
});

app.listen(8000, () => console.log("✅ Server running on port 5000"));
