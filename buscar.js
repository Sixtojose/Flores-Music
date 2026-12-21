const limpar = s => String(s || '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

export default async function handler(req, res) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.status(500).json({ erro: 'Falta a variável YOUTUBE_API_KEY na Vercel.' });

  const q = String(req.query.q || '').trim().slice(0, 100);
  const params = new URLSearchParams({ part: 'snippet', videoCategoryId: '10', maxResults: '20', key });
  let endpoint = 'search';
  if (q) {
    params.set('q', q);
    params.set('type', 'video');
    params.set('videoEmbeddable', 'true');
  } else {
    endpoint = 'videos'; // sem texto: músicas em alta no Brasil
    params.set('chart', 'mostPopular');
    params.set('regionCode', 'BR');
  }

  try {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/${endpoint}?${params}`);
    const dados = await r.json();
    if (!r.ok) return res.status(r.status).json({ erro: 'O YouTube recusou a busca. Confira a chave ou o limite diário.' });
    res.setHeader('Cache-Control', 's-maxage=3600');
    res.status(200).json(dados.items.map(v => ({
      id: v.id.videoId || v.id,
      titulo: limpar(v.snippet.title),
      artista: limpar(v.snippet.channelTitle),
      capa: v.snippet.thumbnails.medium.url
    })));
  } catch {
    res.status(502).json({ erro: 'Não foi possível falar com o YouTube.' });
  }
}
