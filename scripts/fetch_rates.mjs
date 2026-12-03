import fs from 'node:fs';

const current = JSON.parse(fs.readFileSync('rates.json', 'utf8'));

async function fetchIbja() {
  const res = await fetch('https://www.ibjarates.com/', {
    headers: { 'User-Agent': 'MarketTrackerBot/1.0' }
  });
  if (!res.ok) throw new Error('IBJA HTTP ' + res.status);
  const html = await res.text();
  // Extract 10g Gold 999 / 916 / 750 and 1kg Silver 999 if present in table
  const extract = (label) => {
    const re = new RegExp(label + '[^0-9]*([0-9]{4,7})', 'i');
    const m = html.match(re);
    return m ? Number(m[1]) : null;
  };
  const g999 = extract('Gold 999');
  const g916 = extract('Gold 916');
  const g750 = extract('Gold 750');
  const s999 = extract('Silver 999');
  return {
    gold24: g999 ? Number((g999 / 10).toFixed(2)) : current.ibja.gold24,
    gold22: g916 ? Number((g916 / 10).toFixed(2)) : current.ibja.gold22,
    gold18: g750 ? Number((g750 / 10).toFixed(2)) : current.ibja.gold18,
    silver: s999 ? Number((s999 / 1000).toFixed(2)) : current.ibja.silver
  };
}

try {
  const ibja = await fetchIbja();
  current.ibja = ibja;
  current.updatedAt = new Date().toISOString();
  fs.writeFileSync('rates.json', JSON.stringify(current, null, 2) + '\n');
  console.log('Updated rates.json:', current.ibja);
} catch (err) {
  console.error('Keeping previous verified snapshot:', err.message);
}
