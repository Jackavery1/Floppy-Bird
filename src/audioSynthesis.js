import { GAME_CONFIG } from './config.js';
import { connectGain, effectiveGain } from './audioEngine.js';

const ATTACK_SEC = 0.008;

export function playTone(ctx, { type = 'sine', duration, peakGain, freqAt, freqRamp, delay = 0 }) {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    connectGain(ctx, gain);
    osc.type = type;
    if (freqRamp != null) {
        osc.frequency.setValueAtTime(freqAt, t);
        osc.frequency.exponentialRampToValueAtTime(freqRamp, t + duration);
    } else {
        osc.frequency.value = freqAt;
    }
    const peak = effectiveGain(peakGain);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(peak, t + ATTACK_SEC);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.start(t);
    osc.stop(t + duration);
}

function playNoise(ctx, { duration, peakGain, filterFreq = 420, delay = 0 }) {
    const t = ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    src.connect(filter);
    filter.connect(gain);
    connectGain(ctx, gain);
    const peak = effectiveGain(peakGain);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(peak, t + ATTACK_SEC);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.start(t);
    src.stop(t + duration);
}

export function playJump(ctx) {
    playTone(ctx, { type: 'sine', freqAt: 380, freqRamp: 920, duration: 0.09, peakGain: 0.22 });
    playTone(ctx, {
        type: 'triangle',
        freqAt: 520,
        freqRamp: 780,
        duration: 0.05,
        peakGain: 0.08,
        delay: 0.02,
    });
}

function isScoreMilestone(score) {
    return score > 0 && score % 10 === 0;
}

function isStreakMilestone(score) {
    return GAME_CONFIG.round.streakMilestones.includes(score);
}

export function getScoreToneType(score) {
    const variants = ['sine', 'triangle', 'square'];
    return variants[score % variants.length];
}

export function playScore(ctx, score = 1) {
    const boost = Math.min(score, 25) * 12;
    const primaryType = getScoreToneType(score);
    const detune = (score % 5) * 8;
    playTone(ctx, {
        type: primaryType,
        freqAt: 660 + boost + detune,
        duration: 0.15,
        peakGain: 0.3,
    });
    playTone(ctx, {
        type: score % 2 === 0 ? 'sine' : 'triangle',
        freqAt: 880 + boost + detune,
        duration: 0.12,
        peakGain: 0.26,
        delay: 0.06,
    });
    if (isScoreMilestone(score) && score !== 20) {
        const tier = Math.floor(score / 10);
        playTone(ctx, {
            type: 'square',
            freqAt: 520 + tier * 35,
            freqRamp: 1040 + tier * 35,
            duration: 0.22,
            peakGain: 0.28,
            delay: 0.1,
        });
    } else if (score === 5) {
        playTone(ctx, {
            type: 'triangle',
            freqAt: 620,
            freqRamp: 880,
            duration: 0.16,
            peakGain: 0.22,
            delay: 0.08,
        });
    } else if (score === 15) {
        playTone(ctx, {
            type: 'triangle',
            freqAt: 700,
            freqRamp: 960,
            duration: 0.18,
            peakGain: 0.24,
            delay: 0.09,
        });
    } else if (score === 20) {
        playTone(ctx, {
            type: 'square',
            freqAt: 780,
            freqRamp: 1180,
            duration: 0.24,
            peakGain: 0.3,
            delay: 0.1,
        });
        playTone(ctx, {
            type: 'sine',
            freqAt: 520,
            freqRamp: 920,
            duration: 0.18,
            peakGain: 0.18,
            delay: 0.14,
        });
    } else if (isStreakMilestone(score)) {
        const idx = GAME_CONFIG.round.streakMilestones.indexOf(score);
        playTone(ctx, {
            type: 'triangle',
            freqAt: 740 + idx * 40,
            freqRamp: 980 + idx * 40,
            duration: 0.18,
            peakGain: 0.24,
            delay: 0.08,
        });
    }
}

export function playGameOver(ctx) {
    playTone(ctx, { type: 'triangle', freqAt: 440, freqRamp: 80, duration: 0.28, peakGain: 0.32 });
    playTone(ctx, {
        type: 'sine',
        freqAt: 220,
        freqRamp: 55,
        duration: 0.35,
        peakGain: 0.18,
        delay: 0.08,
    });
}

export function playGround(ctx) {
    playNoise(ctx, { duration: 0.14, peakGain: 0.45, filterFreq: 320 });
    playTone(ctx, {
        type: 'sine',
        freqAt: 110,
        freqRamp: 55,
        duration: 0.1,
        peakGain: 0.22,
        delay: 0.02,
    });
}

/** Accord de puissance : fondamentale, quinte, octave. */
export function playRiff(ctx) {
    for (const freqAt of [110, 165, 220]) {
        playTone(ctx, {
            type: 'sawtooth',
            freqAt,
            freqRamp: freqAt * 0.97,
            duration: 0.42,
            peakGain: 0.13,
        });
    }
    playNoise(ctx, { duration: 0.2, peakGain: 0.3, filterFreq: 900 });
}

/** Annonce une attaque : elle doit passer au-dessus de la musique des boss. */
export function playAlert(ctx) {
    for (const delay of [0, 0.16, 0.32]) {
        playTone(ctx, { type: 'square', freqAt: 880, duration: 0.09, peakGain: 0.2, delay });
    }
}

export function playWave(ctx) {
    playTone(ctx, { type: 'sawtooth', freqAt: 90, freqRamp: 320, duration: 0.3, peakGain: 0.2 });
}

/** Cri de boss : deux dents de scie désaccordées qui descendent, dans un souffle. */
export function playRoar(ctx) {
    for (const freqAt of [150, 158, 226])
        playTone(ctx, {
            type: 'sawtooth',
            freqAt,
            freqRamp: freqAt * 0.42,
            duration: 0.85,
            peakGain: 0.12,
        });
    playNoise(ctx, { duration: 0.8, peakGain: 0.34, filterFreq: 700 });
}

/** Affiche d'un duel : un coup sourd, puis un accord qui claque. */
export function playClash(ctx) {
    playNoise(ctx, { duration: 0.5, peakGain: 0.24, filterFreq: 2600 });
    playTone(ctx, { type: 'sine', freqAt: 130, freqRamp: 38, duration: 0.5, peakGain: 0.3 });
    for (const freqAt of [82.4, 123.5, 164.8, 247])
        playTone(ctx, { type: 'sawtooth', freqAt, duration: 1.1, peakGain: 0.055, delay: 0.03 });
}

/** Un trait de crayon rageur. */
export function playScratch(ctx) {
    playNoise(ctx, { duration: 0.16, peakGain: 0.42, filterFreq: 3800 });
}

/** On se cogne, sans se faire mal. */
export function playBump(ctx) {
    playTone(ctx, { type: 'triangle', freqAt: 300, freqRamp: 90, duration: 0.16, peakGain: 0.3 });
    playNoise(ctx, { duration: 0.07, peakGain: 0.2, filterFreq: 900 });
}

/** Un rire aigu, en petites notes qui descendent. */
export function playLaugh(ctx) {
    [880, 784, 880, 740, 659].forEach((freqAt, i) =>
        playTone(ctx, {
            type: 'triangle',
            freqAt,
            freqRamp: freqAt * 0.86,
            duration: 0.09,
            peakGain: 0.28,
            delay: i * 0.12,
        })
    );
}
