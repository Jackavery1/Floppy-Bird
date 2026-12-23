/**
 * Transforme les morceaux bruts (Suno) en boucles prêtes pour le jeu.
 *
 *   npm run musiques            toutes les pistes trouvées dans musiques-brutes/
 *   npm run musiques -- jeu     une seule piste
 *
 * Réglages par piste dans scripts/musiques.json :
 *   debut    seconde du premier temps fort à garder
 *   bpm      tempo réel du morceau généré
 *   mesures  longueur de la boucle, en mesures à 4 temps
 *   intro    true : le début du morceau est joué une fois, avant la boucle
 *
 *   fin      conclusion jouée à la mort : { debut, duree } en secondes, facultatif
 *
 * Nécessite ffmpeg.
 */
import { spawnSync } from 'node:child_process';
import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    rmSync,
    statSync,
    writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INPUT_DIR = path.join(root, 'musiques-brutes');
const OUTPUT_DIR = path.join(root, 'src', 'musiques');
/** Durée des boucles, lue par `src/audioMusic.js`. */
const LOOPS_FILE = path.join(OUTPUT_DIR, 'boucles.json');
/** Fondu qui recolle la fin de la boucle sur son début. */
const CROSSFADE_SEC = 0.04;
const SAMPLE_RATE = 44100;
const FINALE_FADE_SEC = 1.5;
/** Sous le volume des bruitages du jeu. */
const LOUDNESS = 'loudnorm=I=-16:TP=-1.5:LRA=11';

export function loopSeconds({ bpm, mesures }) {
    return (mesures * 4 * 60) / bpm;
}

/**
 * Entrées : 0 = du début du fichier à la fin de la boucle, 1 = ce qui précède la boucle.
 * Les dernières millisecondes glissent vers ce qui précédait `debut` : le retour en arrière
 * est continu, et une introduction éventuelle reste intacte.
 */
export function buildFilter(duree, fondu = CROSSFADE_SEC) {
    const raccord = duree - fondu;
    return [
        `[0:a]afade=t=out:st=${raccord}:d=${fondu}:curve=tri[corps]`,
        `[1:a]afade=t=in:st=0:d=${fondu}:curve=tri,adelay=${Math.round(raccord * SAMPLE_RATE)}S:all=1[avant]`,
        `[corps][avant]amix=inputs=2:duration=first:normalize=0[out]`,
    ].join(';');
}

function run(command, args) {
    const result = spawnSync(command, args, { encoding: 'utf8' });
    if (result.error) throw new Error(`${command} introuvable : installe ffmpeg.`);
    if (result.status !== 0) throw new Error(result.stderr.trim().split('\n').at(-1));
    return result.stdout;
}

/** Attaque nette, extinction douce. */
function prepareFinale(name, { debut, duree }, source) {
    const fondu = Math.min(FINALE_FADE_SEC, duree / 2);
    const filter = `afade=t=in:d=0.01,afade=t=out:st=${duree - fondu}:d=${fondu}`;
    run('ffmpeg', [
        '-y',
        ...['-ss', String(debut), '-t', String(duree), '-i', source, '-af', filter],
        ...['-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '128k'],
        path.join(OUTPUT_DIR, `fin-${name}.mp3`),
    ]);
    console.log(`✓ fin-${name}.mp3 : ${duree} s`);
}

function prepare(name, settings) {
    const file = readdirSync(INPUT_DIR).find(
        (f) => /\.(mp3|wav|m4a|flac)$/i.test(f) && path.parse(f).name === name
    );
    if (!file) {
        console.log(`· ${name} : aucun fichier dans musiques-brutes/`);
        return;
    }
    const input = path.join(INPUT_DIR, file);
    const output = path.join(OUTPUT_DIR, `${name}.mp3`);
    const total = Number(
        run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', input])
    );
    const duration = loopSeconds(settings);
    if (settings.debut < CROSSFADE_SEC) {
        throw new Error(`${name} : « debut » doit valoir au moins ${CROSSFADE_SEC} seconde.`);
    }
    if (settings.debut + duration > total) {
        throw new Error(
            `${name} : boucle de ${duration.toFixed(1)} s trop longue pour un morceau de ${total.toFixed(1)} s. Baisse « mesures » ou « debut ».`
        );
    }
    const temp = path.join(mkdtempSync(path.join(tmpdir(), 'floppy-')), 'normalise.wav');
    run('ffmpeg', ['-y', '-i', input, '-af', LOUDNESS, '-ar', String(SAMPLE_RATE), temp]);
    const from = settings.intro ? 0 : settings.debut;
    const length = settings.debut + duration - from;
    const extract = (start, length) => ['-ss', String(start), '-t', String(length), '-i', temp];
    run('ffmpeg', [
        '-y',
        ...extract(from, length),
        ...extract(settings.debut - CROSSFADE_SEC, CROSSFADE_SEC),
        ...['-filter_complex', buildFilter(length)],
        ...['-map', '[out]', '-map_metadata', '-1'],
        ...['-c:a', 'libmp3lame', '-b:a', '128k', output],
    ]);
    if (settings.fin) prepareFinale(name, settings.fin, temp);
    rmSync(path.dirname(temp), { recursive: true });
    const ko = Math.round(statSync(output).size / 1024);
    const loops = existsSync(LOOPS_FILE) ? JSON.parse(readFileSync(LOOPS_FILE, 'utf8')) : {};
    loops[name] = Number(duration.toFixed(4));
    writeFileSync(LOOPS_FILE, `${JSON.stringify(loops, null, 4)}\n`);
    const intro = settings.intro ? `introduction de ${settings.debut.toFixed(1)} s, ` : '';
    console.log(`✓ ${name}.mp3 : ${intro}boucle de ${duration.toFixed(1)} s, ${ko} Ko`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const settings = JSON.parse(readFileSync(path.join(root, 'scripts', 'musiques.json'), 'utf8'));
    const only = process.argv[2];
    if (only && !settings[only]) {
        console.error(`Piste inconnue : ${only}. Pistes : ${Object.keys(settings).join(', ')}`);
        process.exit(1);
    }
    if (!existsSync(INPUT_DIR)) mkdirSync(INPUT_DIR);
    mkdirSync(OUTPUT_DIR, { recursive: true });
    for (const name of only ? [only] : Object.keys(settings)) {
        try {
            prepare(name, settings[name]);
        } catch (error) {
            console.error(`✗ ${error.message}`);
            process.exitCode = 1;
        }
    }
}
