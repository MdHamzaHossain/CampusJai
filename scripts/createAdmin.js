// npm run admin:create -- "Full Name" email@example.com
// Creates an admin account in the database from .env (DATABASE_URL).
// The password is typed at a hidden prompt, so it stays out of your shell
// history. For scripts, set ADMIN_PASSWORD in the environment instead.
const readline = require("readline");
const prisma = require("../src/db/prisma");
const createAdmin = require("../src/functions/createAdmin");

// Ask for a password without showing what is typed
function askPassword(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (text) => {
      // show the question, hide everything typed after it
      if (text.startsWith(question)) rl.output.write(text);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

async function main() {
  const [name, email] = process.argv.slice(2);
  if (!name || !email) {
    console.log('Usage: npm run admin:create -- "Full Name" email@example.com');
    process.exitCode = 1;
    return;
  }

  const password = process.env.ADMIN_PASSWORD || (await askPassword("Password (min 8 characters): "));
  const admin = await createAdmin({ name, email, password });
  console.log(`Admin created: ${admin.name} <${admin.email}>`);
}

main()
  .catch((error) => {
    console.error("Could not create the admin: " + error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
