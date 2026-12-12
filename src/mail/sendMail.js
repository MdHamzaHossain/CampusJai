// Sends an email.
// There is no mail account in this project, so mail is printed to the server
// log (MAIL_TRANSPORT=console, the default) and the demo works offline.
// Tests use MAIL_TRANSPORT=memory: mail is kept in sentMail for the test to read.
const sentMail = [];

async function sendMail({ to, subject, text }) {
  if (process.env.MAIL_TRANSPORT === "memory") {
    sentMail.push({ to: to, subject: subject, text: text });
    return;
  }
  console.log(`\n----- Email to ${to} -----\nSubject: ${subject}\n\n${text}\n----- end of email -----\n`);
}

module.exports = { sendMail, sentMail };
