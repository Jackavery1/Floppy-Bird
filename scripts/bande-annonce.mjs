/**
 * Bande-annonce en 1920×1080 : `npm run build && npm run store:film` (ffmpeg requis).
 * Résultat : `store/paquets/bande-annonce-<langue>.mp4`. Les plans changent sur la mesure.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { creerCarton, creerFin } from './store/affiches.mjs';
import { ouvrirStudio, racine } from './store/studio.mjs';

const IMAGES_PAR_S = 30;
/** Une mesure de `jeu.mp3` : quatre temps à 150 à la minute. */
const MESURE_S = 1.6;
const PAS_PAR_IMAGE = 60 / IMAGES_PAR_S;

/** [début en pas de 1/60 s, durée en mesures] ; `texte` reste jusqu'au suivant. */
const PLANS = [
    { film: 4, debut: 150, mesures: 1, texte: 'eleves' },
    { film: 5, debut: 150, mesures: 1 },
    { film: 8, debut: 110, mesures: 1.5, texte: 'rature' },
    { film: 10, debut: 150, mesures: 1.5, texte: 'silence' },
    { epreuve: 'riffbec-1', debut: 330, mesures: 1, texte: 'heros' },
    { epreuve: 'boulonbat-1', debut: 380, mesures: 1 },
    { epreuve: 'escarbille-1', debut: 340, mesures: 1 },
    { epreuve: 'hurlotte-1', debut: 360, mesures: 1, texte: 'vols' },
    { epreuve: 'grondin-1', debut: 350, mesures: 1 },
    { epreuve: 'xylofaon-1', debut: 350, mesures: 1 },
    { epreuve: 'orguepe-1', debut: 360, mesures: 0.5 },
    { epreuve: 'theremite-1', debut: 340, mesures: 0.5 },
    { epreuve: 'accordillo-1', debut: 340, mesures: 0.5 },
    { epreuve: 'cornemouette-1', debut: 360, mesures: 0.5 },
    { epreuve: 'contrebasset-1', debut: 360, mesures: 0.5 },
    { epreuve: 'metrognome-1', debut: 360, mesures: 0.5 },
    { film: 0, nom: 'duel-riffbec-boss', debut: 0, mesures: 1, texte: 'boss' },
    { epreuve: 'riffbec-boss', debut: 420, mesures: 1 },
    { epreuve: 'cornemouette-boss', debut: 340, mesures: 1 },
    { epreuve: 'escarbille-boss', debut: 700, mesures: 1 },
    { film: 0, nom: 'duel-final', debut: 0, mesures: 1, texte: 'finale' },
    { epreuve: 'final', debut: 1000, mesures: 2 },
];
const FIN_MESURES = 3;
/** Le Silence coupe la musique ; elle revient avec la première épreuve. */
const COUPURE_S = 3.5 * MESURE_S;
const REPRISE_S = 5 * MESURE_S;

const TEXTES = {
    'fr-FR': {
        eleves: 'Ils étaient douze élèves.',
        rature: 'Leur maître a chassé le Silence.',
        silence: 'Il est revenu.',
        heros: 'Douze héros.',
        vols: 'Douze façons de voler.',
        boss: 'Treize boss.',
        finale: 'Rends-leur la musique.',
        fin: 'Dans ton navigateur',
    },
    'en-US': {
        eleves: 'They were twelve pupils.',
        rature: 'Their master cast out the Silence.',
        silence: 'He came back.',
        heros: 'Twelve heroes.',
        vols: 'Twelve ways to fly.',
        boss: 'Thirteen bosses.',
        finale: 'Give them back their music.',
        fin: 'In your browser',
    },
};

const secondes = (mesures) => mesures * MESURE_S;
const dureeJeu = secondes(PLANS.reduce((somme, { mesures }) => somme + mesures, 0));
const duree = dureeJeu + secondes(FIN_MESURES);

/** Début et fin de chaque texte. */
function calendrier() {
    const textes = [];
    let instant = 0;
    for (const { texte, mesures } of PLANS) {
        if (texte) {
            if (textes.length) textes.at(-1).fin = instant;
            textes.push({ texte, debut: instant, fin: dureeJeu });
        }
        instant += secondes(mesures);
    }
    return textes;
}

function filtres(textes) {
    const dernier = textes.length + 1;
    const lignes = [
        '[0:v]split[fond][jeu]',
        '[fond]scale=480:-2,crop=480:270,gblur=sigma=14,eq=brightness=-0.18,scale=1920:1080[flou]',
        '[jeu]pad=iw+12:ih+12:6:6:color=0xffd54f[ecran]',
        '[flou][ecran]overlay=1200:22[v0]',
        ...textes.map(
            ({ debut, fin }, i) =>
                `[v${i}][${i + 1}:v]overlay=0:0:enable='between(t,${debut},${fin - 0.02})'[v${i + 1}]`
        ),
        `[v${textes.length}][${dernier}:v]overlay=0:0:enable='gte(t,${dureeJeu - 0.01})',` +
            `fade=t=out:st=${duree - 0.6}:d=0.6,format=yuv420p[video]`,
        `[${dernier + 1}:a]atrim=0:${COUPURE_S + 0.5},afade=t=out:st=${COUPURE_S}:d=0.5[calme]`,
        `[${dernier + 2}:a]atrim=0:${duree - REPRISE_S},asetpts=PTS-STARTPTS,` +
            `afade=t=out:st=${duree - REPRISE_S - 2}:d=2,adelay=${REPRISE_S * 1000}:all=1[metal]`,
        '[calme][metal]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.9[son]',
    ];
    return lignes.join(';');
}

function lancerFfmpeg(cartons, textes, sortie) {
    const musique = (nom) => ['-i', path.join(racine, `src/musiques/${nom}.mp3`)];
    const ffmpeg = spawn(
        'ffmpeg',
        [
            ...['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(IMAGES_PAR_S)],
            ...['-c:v', 'mjpeg', '-i', '-'],
            ...cartons.flatMap((fichier) => ['-i', fichier]),
            ...musique('menu'),
            ...musique('jeu'),
            ...['-filter_complex', filtres(textes), '-map', '[video]', '-map', '[son]'],
            ...[
                '-c:v',
                'libx264',
                '-crf',
                '20',
                '-preset',
                'medium',
                '-c:a',
                'aac',
                '-b:a',
                '192k',
            ],
            ...['-t', String(duree), '-movflags', '+faststart', sortie],
        ],
        { stdio: ['pipe', 'inherit', 'inherit'] }
    );
    const fini = new Promise((reussi, rate) => {
        ffmpeg.on('error', rate);
        ffmpeg.on('close', (code) => (code ? rate(new Error(`ffmpeg : ${code}`)) : reussi()));
    });
    return { fini, entree: ffmpeg.stdin };
}

async function tourner(studio, langue, dossier) {
    // 640 × 1,6 = 1 024 pixels de haut : la taille exacte de l'écran dans la vidéo.
    const tournage = await studio.telephone(langue, 1.6);
    await tournage.aventure();
    const personnages = await tournage.personnages();
    const textes = calendrier();
    const mots = TEXTES[langue];
    const images = [
        ...(await Promise.all(
            textes.map(({ texte }) => creerCarton(studio.navigateur, mots[texte]))
        )),
        await creerFin(studio.navigateur, personnages, mots.fin),
    ];
    const cartons = images.map((image, i) => {
        const fichier = path.join(dossier, `carton-${langue}-${i}.png`);
        fs.writeFileSync(fichier, image);
        return fichier;
    });
    const sortie = path.join(dossier, `bande-annonce-${langue.slice(0, 2)}.mp4`);
    const { fini, entree } = lancerFfmpeg(cartons, textes, sortie);
    const ecrire = async (base64) => {
        const image = Buffer.from(base64, 'base64');
        if (!entree.write(image)) await new Promise((suite) => entree.once('drain', suite));
        return image;
    };

    let derniere;
    for (const { film, nom, epreuve, debut, mesures } of PLANS) {
        const nombre = secondes(mesures) * IMAGES_PAR_S;
        let appuis = [];
        if (epreuve) appuis = await tournage.epreuve(epreuve, debut + nombre * PAS_PAR_IMAGE);
        else await tournage.film(film, nom);
        await tournage.avancer(debut, appuis);
        for (let i = 0; i < nombre; i++) {
            const pas = debut + i * PAS_PAR_IMAGE;
            const suite = appuis.slice(pas, pas + PAS_PAR_IMAGE);
            derniere = await ecrire(await tournage.image(PAS_PAR_IMAGE, suite, 'image/jpeg'));
        }
    }
    for (let i = 0; i < secondes(FIN_MESURES) * IMAGES_PAR_S; i++)
        await ecrire(derniere.toString('base64'));
    entree.end();
    await fini;
    for (const fichier of cartons) fs.rmSync(fichier);
    console.log(`✓ ${path.relative(racine, sortie)} : ${duree.toFixed(1)} s`);
}

const dossier = path.join(racine, 'store/paquets');
fs.mkdirSync(dossier, { recursive: true });
const studio = await ouvrirStudio();
try {
    for (const langue of Object.keys(TEXTES)) await tourner(studio, langue, dossier);
} finally {
    await studio.fermer();
}
