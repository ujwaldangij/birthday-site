const fs = require('fs');
const nodemailer = require('nodemailer');

// Aaj ki date India time mein
const ist = new Date(Date.now() + 5.5 * 36e5);
const today = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
const daysLeft = dob => {
  const [, m, d] = dob.split('-').map(Number);
  let next = Date.UTC(ist.getUTCFullYear(), m-1, d);
  if (next < today) next = Date.UTC(ist.getUTCFullYear()+1, m-1, d);
  return (next - today) / 864e5;
};

(async () => {
  const {MAIL_USER, MAIL_PASS, MAIL_TO, SITE_URL, TEST} = process.env;
  const due = JSON.parse(fs.readFileSync('data/people.json'))
    .map(p => ({...p, left: daysLeft(p.dob)}))
    .filter(p => TEST === 'true' || p.left === 2 || p.left === 0);
  if (!due.length) return console.log('Aaj koi reminder nahi.');
  const mail = nodemailer.createTransport({service:'gmail', auth:{user:MAIL_USER, pass:MAIL_PASS}});
  for (const p of due) {
    await mail.sendMail({
      from: `"Birthday Reminder" <${MAIL_USER}>`, to: MAIL_TO || MAIL_USER,
      subject: p.left ? `${p.name} ka birthday ${p.left} din mein hai 🎂` : `Aaj ${p.name} ka birthday hai 🥳`,
      text: `${p.name}\nWish page: ${(SITE_URL || '').replace(/\/$/, '')}/view.html?p=${p.id}`
    });
    console.log('Mail bhej diya');
  }
})().catch(e => { console.error(e.message); process.exit(1); });
