import { getBackgroundPeriod } from './backgroundTextures.js';

const SUN_W = 52;
const SUN_H = 52;
const MOON_W = 44;
const MOON_H = 44;

/** @param {import('phaser').GameObjects.Graphics} g */
function drawSunTexture(g) {
    const cx = SUN_W / 2;
    const cy = SUN_H / 2;
    g.fillStyle(0xffd54f, 0.18);
    g.fillCircle(cx, cy, 24);
    g.fillStyle(0xffd54f, 0.32);
    g.fillCircle(cx, cy, 18);
    g.fillStyle(0xffeb3b, 1);
    g.fillCircle(cx, cy, 14);
    g.lineStyle(2, 0xffeb3b, 0.55);
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const x1 = cx + Math.cos(a) * 17;
        const y1 = cy + Math.sin(a) * 17;
        const x2 = cx + Math.cos(a) * 22;
        const y2 = cy + Math.sin(a) * 22;
        g.lineBetween(x1, y1, x2, y2);
    }
}

/**
 * Croissant : cercle dont on retire un second cercle décalé. Tracé en polygone pour rester
 * transparent sur tous les ciels.
 */
function crescentPoints(cx, cy, r, dx, dy, cutR, steps = 48) {
    const circle = (ox, oy, radius) =>
        Array.from({ length: steps }, (_, i) => {
            const angle = (i / steps) * Math.PI * 2;
            return { x: ox + Math.cos(angle) * radius, y: oy + Math.sin(angle) * radius };
        });
    const outer = circle(0, 0, r).filter((p) => Math.hypot(p.x - dx, p.y - dy) >= cutR);
    const inner = circle(dx, dy, cutR).filter((p) => Math.hypot(p.x, p.y) <= r);
    return [...outer, ...inner.reverse()].map((p) => ({ x: cx + p.x, y: cy + p.y }));
}

/** @param {import('phaser').GameObjects.Graphics} g */
function drawMoonTexture(g) {
    const cx = MOON_W / 2;
    const cy = MOON_H / 2;
    g.fillStyle(0xfffde7, 1);
    g.fillPoints(crescentPoints(cx, cy, 15, 7, -5, 13), true);
}

/** @param {import('phaser').Scene} scene */
export function createCelestialTextures(scene) {
    if (!scene.textures.exists('sun')) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        drawSunTexture(g);
        g.generateTexture('sun', SUN_W, SUN_H);
        g.destroy();
    }
    if (!scene.textures.exists('moon')) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        drawMoonTexture(g);
        g.generateTexture('moon', MOON_W, MOON_H);
        g.destroy();
    }
}

/** Haut gauche : le coin droit appartient au bouton pause. */
const CELESTIAL_ANCHOR = Object.freeze({ x: 52, y: 52 });

/** @param {import('phaser').Scene} scene */
export function createCelestialSprite(scene) {
    const isNight = getBackgroundPeriod() === 'night';
    const key = isNight ? 'moon' : 'sun';
    const sprite = scene.add.sprite(CELESTIAL_ANCHOR.x, CELESTIAL_ANCHOR.y, key);
    sprite.setAlpha(isNight ? 0.92 : 0.95);
    return sprite;
}
