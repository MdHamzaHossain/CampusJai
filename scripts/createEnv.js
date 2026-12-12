// npm run env
// Creates .env from .env.example if it is missing, and fills in a random
// SESSION_SECRET if it is empty or absent. Never changes a secret that is set,
// because that would log everyone out.
const fs = require("fs");
const crypto = require("crypto");

if (!fs.existsSync(".env")) fs.copyFileSync(".env.example", ".env");

let text = fs.readFileSync(".env", "utf8");
const secret = crypto.randomBytes(32).toString("hex");

// SESSION_SECRET="" or SESSION_SECRET= with nothing after it
const emptyLine = /^SESSION_SECRET=(""|'')?(?=[ \t]*\r?$)/m;

if (emptyLine.test(text)) {
  text = text.replace(emptyLine, `SESSION_SECRET="${secret}"`);
  fs.writeFileSync(".env", text);
  console.log("Added a random SESSION_SECRET to .env");
} else if (!/^SESSION_SECRET=/m.test(text)) {
  if (!text.endsWith("\n")) text += "\n";
  text += `\n# Signs login cookies. Made by "npm run env"; keep it secret.\nSESSION_SECRET="${secret}"\n`;
  fs.writeFileSync(".env", text);
  console.log("Added a random SESSION_SECRET to .env");
}
