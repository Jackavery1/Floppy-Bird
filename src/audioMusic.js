/** Musique de fond — fichiers en boucle, branchés sur le contexte audio des bruitages. */
import { getAudioContext, getMasterNode } from './audioEngine.js';
import { getVolume } from './audioVolume.js';
import { loadBoolFlag, saveBoolFlag } from './boolStorage.js';
import { STORAGE_KEYS } from './storageKeys.js';
import LOOPS from './musiques/boucles.json';

/** Sous les bruitages : le son du point doit rester audible. */
const MUSIC_GAIN = 0.45;
const PAUSE_DUCK = 0.3;
const RAMP_SEC = 0.25;
/** À la mort, la piste ralentit comme une bande qu'on arrête, puis sa conclusion est jouée. */
const TAPE_STOP_SEC = 0.5;
const TAPE_STOP_RATE = 0.35;
const FINALE_DELAY_SEC = 0.35;
const MENU_FADE_IN_SEC = 1.5;
/** En dessous, un échantillon est du silence d'encodage MP3 et non de la musique. */
const SILENCE_THRESHOLD = 0.0008;

/** @typedef {'menu' | 'histoire' | 'jeu' | 'hardcore' | 'defi'} TrackId */

/** Seuls les fichiers présents dans `src/musiques/` sont embarqués. */
const FILES = import.meta.glob('./musiques/*.mp3', {
    eager: true,
    query: '?url',
    import: 'default',
});

/** @type {Record<string, string>} */
let tracks = Object.fromEntries(
    Object.entries(FILES).map(([path, url]) => [path.split('/').pop().replace('.mp3', ''), url])
);

/**
 * Durée de la boucle en secondes, écrite par `npm run musiques`. Ce qui la précède dans le
 * fichier est une introduction, jouée une seule fois : la musique monte avec la partie.
 * @type {Record<string, number>}
 */
let loops = LOOPS;

/** @type {Map<string, Promise<AudioBuffer>>} */
const buffers = new Map();
/** `fin-jeu.mp3`, `fin-hardcore.mp3`, `fin-defi.mp3` : quelques secondes chacun. */
const FINALE_PREFIX = 'fin-';
let gainNode = null;
let source = null;
/** @type {string | null} */
let wanted = null;
let ducked = false;
const TONE_RAMP_SEC = 0.3;
const CLEAR = { cutoff: 20000, rate: 1 };
/** Clarté et hauteur de la musique, voir `legacy/ambianceSonore.js`. */
let tone = CLEAR;
let filter = null;

/** @param {{ cutoff: number, rate: number }} [next] sans argument : son normal */
export function setMusicTone(next = CLEAR) {
    if (next.cutoff === tone.cutoff && next.rate === tone.rate) return;
    tone = next;
    if (!source || source.track.startsWith(FINALE_PREFIX)) return;
    const now = source.context.currentTime;
    filter?.frequency.setTargetAtTime(tone.cutoff, now, TONE_RAMP_SEC);
    source.playbackRate?.setValueAtTime(tone.rate, now);
}

/** Le filtre reste facultatif : sans lui, la musique joue simplement claire. */
function connectWithTone(ctx, node, output) {
    filter = ctx.createBiquadFilter?.() ?? null;
    if (node.playbackRate) node.playbackRate.value = tone.rate;
    if (!filter) {
        node.connect(output);
        return;
    }
    filter.type = 'lowpass';
    filter.frequency.value = tone.cutoff;
    node.connect(filter);
    filter.connect(output);
}

/** @param {TrackId} id */
export function resolveTrack(id) {
    if (tracks[id]) return id;
    // Le menu et les moments graves des films partagent la même piste s'il n'y en a qu'une.
    if (id === 'menu') return tracks.histoire ? 'histoire' : null;
    if (id === 'histoire') return tracks.menu ? 'menu' : null;
    return tracks.jeu ? 'jeu' : null;
}

/** `monde-<nom>.mp3` s'il existe, sinon la piste commune. @param {string} monde @param {TrackId} commune @returns {any} */
export function musiqueDuMonde(monde, commune) {
    const propre = `monde-${monde}`;
    return tracks[propre] ? propre : commune;
}

export function hasMusic() {
    return Object.keys(tracks).length > 0;
}

export function isMusicEnabled() {
    return loadBoolFlag(STORAGE_KEYS.music, true);
}

function targetGain() {
    if (!isMusicEnabled()) return 0;
    return MUSIC_GAIN * getVolume() * (ducked ? PAUSE_DUCK : 1);
}

function rampGain(value, seconds = RAMP_SEC) {
    if (!gainNode) return;
    const now = gainNode.context.currentTime;
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setValueAtTime(gainNode.gain.value, now);
    gainNode.gain.linearRampToValueAtTime(value, now + seconds);
}

/** Bornes de boucle sans le silence ajouté par l'encodeur MP3. @param {AudioBuffer} buffer */
export function findLoopBounds(buffer) {
    const data = buffer.getChannelData(0);
    let start = 0;
    let end = data.length - 1;
    while (start < end && Math.abs(data[start]) < SILENCE_THRESHOLD) start++;
    while (end > start && Math.abs(data[end]) < SILENCE_THRESHOLD) end--;
    if (end <= start) return { start: 0, end: buffer.duration };
    return { start: start / buffer.sampleRate, end: (end + 1) / buffer.sampleRate };
}

/** Un morceau décodé pèse environ 50 Mo : on garde celui du menu et un seul de partie. */
function forgetOtherTracks(track) {
    const menu = resolveTrack('menu');
    if (track === menu || track.startsWith(FINALE_PREFIX)) return;
    for (const key of buffers.keys()) {
        if (key !== menu && key !== track && !key.startsWith(FINALE_PREFIX)) buffers.delete(key);
    }
}

function loadBuffer(ctx, track) {
    forgetOtherTracks(track);
    if (!buffers.has(track)) {
        const loading = fetch(tracks[track])
            .then((response) => response.arrayBuffer())
            .then((bytes) => ctx.decodeAudioData(bytes));
        loading.catch(() => buffers.delete(track));
        buffers.set(track, loading);
    }
    return buffers.get(track);
}

/** Télécharge la piste d'un lieu avant d'y jouer. @param {any} piste */
export function prechargerMusique(piste) {
    const track = resolveTrack(piste);
    const ctx = track && isMusicEnabled() ? getAudioContext() : null;
    if (ctx) loadBuffer(ctx, track).catch(() => {});
}

function stopSource(fadeSec) {
    if (!source) return;
    const old = source;
    source = null;
    rampGain(0, fadeSec);
    old.stop(old.context.currentTime + fadeSec);
    // Chaque piste a son propre gain : le fondu de sortie ne touche pas la suivante.
    gainNode = null;
}

/** @param {TrackId} id @param {{ restart?: boolean, fadeInSec?: number }} [opts] */
export async function playMusic(id, { restart = false, fadeInSec = 0 } = {}) {
    const track = resolveTrack(id);
    ducked = false;
    if (!track || !isMusicEnabled()) {
        stopMusic();
        wanted = id;
        return;
    }
    if (source && source.track === track && !restart) {
        wanted = id;
        rampGain(targetGain());
        return;
    }
    stopSource(RAMP_SEC);
    wanted = id;
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
        const buffer = await loadBuffer(ctx, track);
        // L'écran a changé pendant le chargement, ou un autre appel a déjà lancé la piste.
        if (wanted !== id || source) return;
        const bounds = findLoopBounds(buffer);
        gainNode = ctx.createGain();
        gainNode.gain.value = fadeInSec > 0 ? 0 : targetGain();
        gainNode.connect(getMasterNode(ctx));
        source = ctx.createBufferSource();
        source.track = track;
        source.buffer = buffer;
        source.loop = true;
        const loop = loops[track];
        source.loopStart = loop ? Math.max(bounds.start, bounds.end - loop) : bounds.start;
        source.loopEnd = bounds.end;
        connectWithTone(ctx, source, gainNode);
        source.start(0, bounds.start);
        if (fadeInSec > 0) rampGain(targetGain(), fadeInSec);
        // La musique de partie est prête avant le premier saut.
        if (id === 'menu' && tracks.jeu) loadBuffer(ctx, 'jeu').catch(() => {});
        const finale = FINALE_PREFIX + track;
        if (tracks[finale]) loadBuffer(ctx, finale).catch(() => {});
    } catch {
        /* Fichier illisible : la partie continue sans musique. */
    }
}

/**
 * Mort du joueur : la piste ralentit et s'éteint, sa conclusion résonne, puis l'ambiance du
 * menu accompagne l'écran de fin. Rejouer coupe tout.
 */
export async function endMusic() {
    const playing = source;
    const finale = FINALE_PREFIX + (playing?.track ?? '');
    if (!playing || !isMusicEnabled()) {
        stopMusic();
        return;
    }
    const ctx = playing.context;
    const rate = playing.playbackRate;
    rate?.setValueAtTime(tone.rate, ctx.currentTime);
    rate?.linearRampToValueAtTime(TAPE_STOP_RATE, ctx.currentTime + TAPE_STOP_SEC);
    stopSource(TAPE_STOP_SEC);
    if (!tracks[finale]) {
        // Les pistes des mondes n'ont pas de conclusion : l'ambiance du menu prend la suite.
        playMusic('menu', { fadeInSec: MENU_FADE_IN_SEC });
        return;
    }
    wanted = finale;
    const startAt = ctx.currentTime + FINALE_DELAY_SEC;
    try {
        const buffer = await loadBuffer(ctx, finale);
        if (wanted !== finale || source) return;
        ducked = false;
        gainNode = ctx.createGain();
        gainNode.gain.value = targetGain();
        gainNode.connect(getMasterNode(ctx));
        source = ctx.createBufferSource();
        source.track = finale;
        source.buffer = buffer;
        source.connect(gainNode);
        source.onended = () => {
            if (wanted !== finale) return;
            source = null;
            gainNode = null;
            playMusic('menu', { fadeInSec: MENU_FADE_IN_SEC });
        };
        source.start(Math.max(startAt, ctx.currentTime));
    } catch {
        /* Conclusion illisible : l'écran de fin reste silencieux. */
    }
}

/** @param {number} [fadeSec] */
export function stopMusic(fadeSec = RAMP_SEC) {
    wanted = null;
    stopSource(fadeSec);
}

/** Baisse la musique pendant la pause. @param {boolean} active */
export function duckMusic(active) {
    ducked = active;
    rampGain(targetGain());
}

/** À appeler après un changement de volume général. */
export function syncMusicVolume() {
    rampGain(targetGain(), 0.05);
}

export function toggleMusic() {
    const enabled = !isMusicEnabled();
    saveBoolFlag(STORAGE_KEYS.music, enabled);
    if (enabled && wanted && !wanted.startsWith(FINALE_PREFIX))
        playMusic(/** @type {TrackId} */ (wanted));
    else syncMusicVolume();
    return enabled;
}

/** Tests uniquement. */
export function resetMusicForTests(fakeTracks = {}, fakeLoops = {}) {
    tracks = fakeTracks;
    loops = fakeLoops;
    buffers.clear();
    gainNode = null;
    source = null;
    wanted = null;
    ducked = false;
}
