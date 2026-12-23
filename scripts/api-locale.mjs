/**
 * Sert les fonctions de `api/` pendant `vite` et `vite preview`, avec un classement en mémoire.
 * `npm run dev:classement` lance le jeu ainsi. En ligne, Vercel s'en charge.
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROUTES = { '/api/partie': 'partie.js', '/api/classement': 'classement.js' };

async function handle(req, res, next) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const file = ROUTES[url.pathname.replace(/^.*(?=\/api\/)/, '')];
    if (!file) return next();
    const module = await import(new URL(`../api/${file}`, import.meta.url).href);
    const action = module[req.method];
    if (!action) {
        res.statusCode = 405;
        return res.end();
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const response = await action(
        new Request(url, {
            method: req.method,
            headers: req.headers,
            ...(chunks.length ? { body: Buffer.concat(chunks) } : {}),
        })
    );
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(await response.text());
}

export function localApi() {
    const use = (server) => {
        if (process.env.CLASSEMENT_MEMOIRE === '1') server.middlewares.use(handle);
    };
    return { name: 'api-locale', configureServer: use, configurePreviewServer: use };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    spawn('npx', ['vite'], {
        stdio: 'inherit',
        shell: true,
        env: { ...process.env, CLASSEMENT_MEMOIRE: '1' },
    });
}
