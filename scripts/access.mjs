import fs from "node:fs";
import { TOTP } from "otpauth";
const name = process.argv[2] || "mohamed";
const u = JSON.parse(fs.readFileSync(".local/access.json", "utf8")).users[name];
console.log(
  "Accès de démonstration sur http://127.0.0.1:3000/dashboard/connexion/\nCompte :",
  u.email,
  "\nMot de passe :",
  u.password,
);
if (u.secret)
  console.log(
    "Code TOTP actuel :",
    new TOTP({ secret: u.secret }).generate(),
    "(change toutes les 30 secondes)",
  );
