import { head, put } from '@vercel/blob';

const FILE = 'scanned.json';

async function load() {
  try {
    const { url } = await head(FILE);
    return await (await fetch(url + '?t=' + Date.now())).json();
  } catch {
    return [];
  }
}

const save = arr => put(FILE, JSON.stringify(arr), {
  access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json',
});

// ponytail: baca-tambah-simpan tidak atomic; 2 HP scan di detik yang sama bisa saling timpa. Pindah ke Redis/KV kalau scanner banyak.
export default async function handler(req, res) {
  if (req.method === 'GET') return res.json(await load());

  if (req.method === 'POST') {
    const resi = req.body?.resi;
    if (typeof resi !== 'string' || !resi.trim() || resi.length > 50) return res.status(400).json({ error: 'resi tidak valid' });
    const arr = await load();
    if (!arr.includes(resi)) {
      arr.push(resi);
      await save(arr);
    }
    return res.json(arr);
  }

  if (req.method === 'DELETE') {
    await save([]);
    return res.json([]);
  }

  res.status(405).end();
}
