/// <reference types="vitest/config" />
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { localApi } from './scripts/api-locale.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.BASE_PATH || './';
const pwaScope = base === './' ? './' : base.endsWith('/') ? base : `${base}/`;
/** Jeu livré en paquet : `itch` (`npm run store:itch`) ou `android` (`npm run android:web`). */
const boutique = ['itch', 'android'].includes(process.env.BOUTIQUE);
const enableTestSeam = process.env.VITE_ENABLE_TEST_SEAM === 'true';
const pwaManifest = {
    ...JSON.parse(readFileSync(path.join(root, 'public/manifest.webmanifest'), 'utf8')),
    start_url: pwaScope,
    scope: pwaScope,
};

function phaserScriptSrc(basePath) {
    const normalized = basePath.endsWith('/') ? basePath : `${basePath}/`;
    return `${normalized}vendor/phaser.min.js`;
}

function socialMetaUrls(basePath) {
    const sitePath =
        basePath === './'
            ? '/Floppy-Bird'
            : basePath.endsWith('/')
              ? basePath.slice(0, -1)
              : basePath;
    const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const defaultUrl = vercel ? `https://${vercel}` : `https://jackavery1.github.io${sitePath}`;
    const siteUrl = (process.env.SITE_URL || defaultUrl).replace(/\/$/, '');
    return { siteUrl, imageUrl: `${siteUrl}/captures/partage.png` };
}

export default defineConfig(({ mode }) => {
    const useVendorPhaser = mode === 'production';

    return {
        base,
        define: {
            'import.meta.env.VITE_SITE_PUBLIC': JSON.stringify(
                boutique ? `${socialMetaUrls(base).siteUrl}/` : ''
            ),
            // Le classement mondial a besoin des fonctions de `api/` : Vercel, ou serveur local.
            'import.meta.env.VITE_CLASSEMENT': JSON.stringify(
                process.env.VERCEL || process.env.CLASSEMENT_MEMOIRE ? '1' : ''
            ),
        },
        resolve: {
            alias: useVendorPhaser ? { phaser: path.join(root, 'src/phaser-shim.js') } : {},
        },
        build: {
            rollupOptions: {
                input: {
                    main: path.join(root, 'index.html'),
                    ...(boutique ? {} : { tokens: path.join(root, 'tokens.html') }),
                },
                output: {
                    manualChunks(id) {
                        const normalized = id.replace(/\\/g, '/');
                        if (normalized.includes('node_modules')) {
                            return useVendorPhaser ? undefined : 'phaser';
                        }
                        if (!useVendorPhaser) return undefined;
                        // skins + UI eager ensemble (évite cycle chunks / TDZ menu↔skins).
                        // gameOver hors loader → chunk async `ui-gameover` (skeleton HUD
                        // n’importe plus que le chrome partagé).
                        if (
                            normalized.includes('/src/ui/gameOver/') &&
                            !normalized.endsWith('/uiGameOverLoader.js')
                        ) {
                            return 'ui-gameover';
                        }
                        if (
                            normalized.includes('/src/skins/') ||
                            normalized.includes('/src/ui/') ||
                            normalized.endsWith('/src/uiIndex.js')
                        ) {
                            return 'ui';
                        }
                        return undefined;
                    },
                },
            },
        },
        plugins: [
            localApi(),
            {
                name: 'inject-phaser-vendor',
                transformIndexHtml: {
                    order: 'post',
                    handler(html) {
                        if (!useVendorPhaser) return html;
                        const { siteUrl, imageUrl } = socialMetaUrls(base);
                        let integrityAttr = '';
                        try {
                            const sri = readFileSync(
                                path.join(root, 'public/vendor/phaser.min.js.sri'),
                                'utf8'
                            ).trim();
                            if (sri) integrityAttr = ` integrity="${sri}"`;
                        } catch {
                            /* copy-phaser.mjs produit le SRI avant vite build */
                        }
                        return html
                            .replaceAll('https://jackavery1.github.io/Floppy-Bird/', `${siteUrl}/`)
                            .replace(
                                /(\s*<script type="module")/,
                                `\n    <script defer src="${phaserScriptSrc(base)}"${integrityAttr} crossorigin="anonymous"></script>$1`
                            )
                            .replace(
                                /<meta property="og:url" content="[^"]*" \/>/,
                                `<meta property="og:url" content="${siteUrl}/" />`
                            )
                            .replace(
                                /<meta property="og:image" content="[^"]*" \/>/,
                                `<meta property="og:image" content="${imageUrl}" />`
                            )
                            .replace(
                                /<meta name="twitter:image" content="[^"]*" \/>/,
                                `<meta name="twitter:image" content="${imageUrl}" />`
                            );
                    },
                },
            },
            VitePWA({
                // Dans un paquet, un service worker garderait d'anciennes versions.
                disable: boutique,
                registerType: 'autoUpdate',
                // Pas d’includeAssets : globPatterns couvre déjà public/ + build ;
                // doubler (ex. manifest.webmanifest) → add-to-cache-list-conflicting-entries
                // et precache vide (hors ligne cassé).
                // Icônes déjà globs via public/icons — ne pas les réinjecter depuis le manifest.
                includeManifestIcons: false,
                manifest: pwaManifest,
                workbox: {
                    globPatterns: ['**/*.{js,css,html,png,json,ico,webp,svg,webmanifest,woff2}'],
                    globIgnores: [
                        '**/tokens.html',
                        // Images de partage et d'installation : inutiles en jeu.
                        'captures/**',
                        '**/assets/tokens-*.js',
                        '**/assets/tokens-*.css',
                        // Prod : pas de chunk seam. CI e2e (VITE_ENABLE_TEST_SEAM) : precache
                        // requis pour le reload hors ligne (import dynamique).
                        ...(enableTestSeam ? [] : ['**/assets/testSeam-*.js']),
                    ],
                    // Musiques : hors du précache (trop lourdes), gardées après la première écoute.
                    runtimeCaching: [
                        {
                            urlPattern: /\.mp3$/,
                            handler: 'CacheFirst',
                            options: { cacheName: 'musiques', expiration: { maxEntries: 16 } },
                        },
                    ],
                    navigateFallback: pwaScope === './' ? 'index.html' : `${pwaScope}index.html`,
                    navigateFallbackDenylist: [
                        /\/offline\.html$/,
                        /\/tokens\.html$/,
                        /\/confidentialite\.html$/,
                        /\/credits\.html$/,
                        /\/licences\.txt$/,
                        /\/api\//,
                    ],
                },
                devOptions: {
                    enabled: true,
                    type: 'module',
                },
            }),
        ],
        test: {
            testTimeout: 20_000,
            hookTimeout: 20_000,
            environment: 'node',
            setupFiles: ['tests/setup.js'],
            exclude: ['e2e/**', 'node_modules/**'],
            coverage: {
                provider: 'v8',
                include: ['src/**/*.js'],
                exclude: [
                    'src/skins/skinTypes.js',
                    'src/skins/skinIds.js',
                    'src/phaser-shim.js',
                    'src/testSeam.js',
                    'src/sceneTypes.js',
                    'src/tokensPage.js',
                    'src/testSeam/**',
                    // Affichage de l'aventure : vérifié dans le navigateur (`e2e/adventure.spec.js`).
                    'src/dev/{bouton,panneau}.js',
                    'src/fenetres/**',
                    'src/classement/publication.js',
                    'src/legacy/{LegacyScene,libre,personnages,bilans,coquille,choix,cinematiques,commandes,decompte,decors,dessins,dessinsAttaques,dessinsBoss,dessinsMurs,ecoute,cinematheque,nouvelleAventure,film*,obstacles,pinceaux,textures,vue,vueAttaques,vueFin,vueNoir,vueParcours,extras}.js',
                ],
                reporter: ['text', 'html', 'lcov'],
                // Vitest 5 compte chaque petite fonction : 92 % devient 87 %, à tests identiques.
                thresholds: { lines: 94, functions: 87, branches: 82, statements: 91 },
            },
        },
    };
});
