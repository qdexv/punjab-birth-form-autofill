import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

function punjabiDevProxy() {
  return {
    name: 'punjabi-dev-proxy',
    configureServer(server: { middlewares: { use: (path: string, fn: (req: any, res: any) => void) => void } }) {
      server.middlewares.use('/api/punjabi', async (req, res) => {
        const reqUrl = new URL(req.url || '/', 'http://localhost');
        const text = (reqUrl.searchParams.get('text') || '').trim();
        const mode = reqUrl.searchParams.get('mode') === 'translate' ? 'translate' : 'transliterate';
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        if (!text) {
          res.end(JSON.stringify({ punjabi: '' }));
          return;
        }
        try {
          if (mode === 'translate') {
            const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pa&dt=t&q=${encodeURIComponent(text)}`;
            const upstream = await fetch(gtxUrl);
            const json = (await upstream.json()) as unknown[][];
            const translated = Array.isArray(json?.[0])
              ? json[0].map((seg: unknown) => (Array.isArray(seg) ? String(seg[0] || '') : '')).join('').trim()
              : '';
            res.end(JSON.stringify({ punjabi: translated || text, mode }));
          } else {
            const itUrl = `https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=pa-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8&app=demopage`;
            const upstream = await fetch(itUrl);
            const json = (await upstream.json()) as [string, Array<[string, string[]]>];
            const candidate = json?.[1]?.[0]?.[1]?.[0];
            res.end(JSON.stringify({ punjabi: typeof candidate === 'string' && candidate ? candidate : text, mode }));
          }
        } catch {
          res.statusCode = 502;
          res.end(JSON.stringify({ error: 'Upstream Punjabi service unavailable' }));
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), punjabiDevProxy()],
})
