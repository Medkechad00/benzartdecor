// Match deployed Node 26 and reject stale ICU time zone data.
// Node 24 / tz 2026b still applies the former UTC+1 rule in December 2026,
// while current Africa/Casablanca data and PostgreSQL correctly use UTC+0.
const date = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date('2026-12-18T23:30:00Z'));
if (Number(process.versions.node.split('.')[0]) !== 26 || date !== '2026-12-18') {
  throw new Error('Node 26 à jour est requis (voir .nvmrc). Les anciennes données de fuseau Casablanca peuvent proposer des dates que Supabase rejette. Mettez Node 26 à jour avant de lancer le site ou les tests.');
}
