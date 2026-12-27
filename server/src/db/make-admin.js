const db = require('./connection');

// Usage: npm run make-admin -- you@example.com
const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error('Add the email of a registered account: npm run make-admin -- you@example.com');
  process.exitCode = 1;
} else {
  const result = db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email);

  if (result.changes === 0) {
    console.error(`No account found for ${email}. Register it in the app first.`);
    process.exitCode = 1;
  } else {
    console.log(`${email} is now an admin. Sign out and sign in again.`);
  }
}
