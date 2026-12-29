import { playInstrument } from './audioInstruments.js';
import { SOUND } from './config.js';
import {
    getVolume,
    cycleSoundLevel as cycleVolumeLevel,
    formatSoundLabel as formatVolumeLabel,
} from './audioVolume.js';
import {
    getAudioContext,
    isAudioAvailable,
    markAudioUnavailable,
    resumeAudio,
    suspendAudio,
} from './audioEngine.js';
import { syncMusicVolume } from './audioMusic.js';
import {
    playAlert,
    playBump,
    playClash,
    playGameOver,
    playGround,
    playJump,
    playLaugh,
    playRiff,
    playRoar,
    playScore,
    playScratch,
    playWave,
} from './audioSynthesis.js';

export { getVolume, setVolume, isMuted, setMuted } from './audioVolume.js';
export { isAudioAvailable, resumeAudio, suspendAudio };
export {
    duckMusic,
    endMusic,
    musiqueDuMonde,
    prechargerMusique,
    hasMusic,
    isMusicEnabled,
    playMusic,
    setMusicTone,
    stopMusic,
    toggleMusic,
} from './audioMusic.js';

export function cycleSoundLevel() {
    if (!isAudioAvailable()) return;
    cycleVolumeLevel();
    syncMusicVolume();
}

export function formatSoundLabel() {
    return formatVolumeLabel(isAudioAvailable());
}

/** Note attrapée dans l'aventure. @param {string} musicien @param {number} rang @param {number} [hauteur] */
export function playNote(musicien, rang, hauteur) {
    if (getVolume() === 0) return;
    try {
        const ctx = getAudioContext();
        if (ctx) playInstrument(ctx, musicien, rang, hauteur);
    } catch {
        markAudioUnavailable();
    }
}

export function playSound(soundName, score = 1) {
    if (getVolume() === 0) return;
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume();
        switch (soundName) {
            case SOUND.JUMP:
                playJump(ctx);
                break;
            case SOUND.SCORE:
                playScore(ctx, score);
                break;
            case SOUND.GAME_OVER:
                playGameOver(ctx);
                break;
            case SOUND.GROUND:
                playGround(ctx);
                break;
            case SOUND.RIFF:
                playRiff(ctx);
                break;
            case SOUND.ALERT:
                playAlert(ctx);
                break;
            case SOUND.WAVE:
                playWave(ctx);
                break;
            case SOUND.ROAR:
                playRoar(ctx);
                break;
            case SOUND.CLASH:
                playClash(ctx);
                break;
            case SOUND.SCRATCH:
                playScratch(ctx);
                break;
            case SOUND.BUMP:
                playBump(ctx);
                break;
            case SOUND.LAUGH:
                playLaugh(ctx);
                break;
        }
    } catch {
        markAudioUnavailable();
    }
}
