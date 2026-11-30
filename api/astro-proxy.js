export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const source = String(req.query.source || '').toLowerCase();
  const query = String(req.query.query || '').trim();
  const name = String(req.query.name || '').trim();

  try {
    if (source === 'nasa') {
      if (!query || !/^SELECT\b/i.test(query) || !/\bpscomppars\b/i.test(query)) {
        return res.status(400).json({ error: 'Invalid NASA TAP query' });
      }
      const url = `https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=${encodeURIComponent(query)}&format=json`;
      const upstream = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': 'StarSpectra/2.3' },
      });
      if (!upstream.ok) {
        return res.status(upstream.status).json({ error: `NASA TAP error ${upstream.status}` });
      }
      const data = await upstream.json();
      res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
      return res.status(200).json(data);
    }

    if (source === 'simbad') {
      if (!query || !/^SELECT\b/i.test(query)) {
        return res.status(400).json({ error: 'Invalid SIMBAD TAP query' });
      }
      const params = new URLSearchParams({
        request: 'doQuery',
        lang: 'adql',
        format: 'json',
        query,
      });
      const upstream = await fetch('https://simbad.cds.unistra.fr/simbad/sim-tap/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
          'User-Agent': 'StarSpectra/2.3',
        },
        body: params.toString(),
      });
      if (!upstream.ok) {
        return res.status(upstream.status).json({ error: `SIMBAD TAP error ${upstream.status}` });
      }
      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.includes('json')) {
        return res.status(502).json({ error: 'SIMBAD TAP returned non-JSON response' });
      }
      const data = await upstream.json();
      res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
      return res.status(200).json(data);
    }

    if (source === 'sesame') {
      if (!name || name.length > 100) {
        return res.status(400).json({ error: 'Invalid Sesame object name' });
      }
      const url = `https://cds.unistra.fr/cgi-bin/nph-sesame/-oI/A?${encodeURIComponent(name)}`;
      const upstream = await fetch(url, {
        headers: { Accept: 'text/plain', 'User-Agent': 'StarSpectra/2.3' },
      });
      if (!upstream.ok) {
        return res.status(upstream.status).json({ error: `Sesame error ${upstream.status}` });
      }
      const text = await upstream.text();
      res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.status(200).send(text);
    }

    return res.status(400).json({ error: 'Unknown source. Use nasa, simbad, or sesame.' });
  } catch (err) {
    return res.status(502).json({
      error: 'Upstream astronomy service unreachable',
      details: err instanceof Error ? err.message : String(err),
    });
  }
}
