/** Les obstacles du mode sans fin : une pile d'enceintes, et sa tête d'ampli côté ouverture. */
const W = 64;
const BW = 48;
const BX = (W - BW) / 2;
const H = 500;
const CAP_H = 20;
/** Hauteur d'une enceinte ; sa grille porte deux haut-parleurs. */
const CABINET_H = 48;

const EDGE = 0x120a18;
const WOOD = 0x3a2338;
const WOOD_LIGHT = 0x6a4560;
const GRILLE = 0x8d7f78;
const GRILLE_DARK = 0x6d615d;
const CONE = 0x2a2026;
const CONE_CENTER = 0xd9c9b4;
const METAL = 0xffc93c;
const METAL_DARK = 0xb87a14;
const LED = 0xff4d6d;

function drawSpeaker(g, cx, cy) {
    // Un disque en pixels : des bandes de plus en plus larges.
    for (const [dy, half] of [
        [-8, 4],
        [-6, 7],
        [-3, 8],
        [3, 7],
        [6, 4],
    ]) {
        g.fillStyle(CONE, 1);
        g.fillRect(cx - half, cy + dy, half * 2, 3);
    }
    g.fillStyle(CONE, 1);
    g.fillRect(cx - 8, cy - 2, 16, 5);
    g.fillStyle(CONE_CENTER, 1);
    g.fillRect(cx - 2, cy - 2, 4, 4);
}

/** Une enceinte, dont le bord haut est en `y`. @param {import('phaser').GameObjects.Graphics} g */
function drawCabinet(g, y) {
    g.fillStyle(EDGE, 1);
    g.fillRect(BX, y, BW, CABINET_H);
    g.fillStyle(WOOD, 1);
    g.fillRect(BX + 1, y + 1, BW - 2, CABINET_H - 2);
    g.fillStyle(WOOD_LIGHT, 1);
    g.fillRect(BX + 1, y + 1, BW - 2, 2);
    g.fillRect(BX + 1, y + 1, 2, CABINET_H - 2);
    g.fillStyle(GRILLE, 1);
    g.fillRect(BX + 5, y + 5, BW - 10, CABINET_H - 10);
    g.fillStyle(GRILLE_DARK, 1);
    for (let row = y + 7; row < y + CABINET_H - 6; row += 4) g.fillRect(BX + 5, row, BW - 10, 1);
    drawSpeaker(g, BX + 14, y + 15);
    drawSpeaker(g, BX + 34, y + 15);
    drawSpeaker(g, BX + 14, y + 33);
    drawSpeaker(g, BX + 34, y + 33);
}

/** Les enceintes s'empilent depuis la tête d'ampli. */
function drawStack(g, yStart, yEnd, fromBottom) {
    g.fillStyle(EDGE, 1);
    g.fillRect(BX, yStart, BW, yEnd - yStart);
    for (let i = 0; i * CABINET_H < yEnd - yStart; i++) {
        const y = fromBottom ? yEnd - (i + 1) * CABINET_H : yStart + i * CABINET_H;
        if (y >= yStart && y + CABINET_H <= yEnd) drawCabinet(g, y);
    }
}

/** @param {import('phaser').GameObjects.Graphics} g */
function drawAmpHead(g, y) {
    g.fillStyle(EDGE, 1);
    g.fillRect(0, y, W, CAP_H);
    g.fillStyle(METAL, 1);
    g.fillRect(1, y + 1, W - 2, CAP_H - 2);
    g.fillStyle(METAL_DARK, 1);
    g.fillRect(1, y + CAP_H - 5, W - 2, 4);
    g.fillStyle(EDGE, 1);
    g.fillRect(6, y + 5, W - 12, 9);
    for (let x = 10; x < 44; x += 8) {
        g.fillStyle(CONE_CENTER, 1);
        g.fillRect(x, y + 7, 5, 5);
        g.fillStyle(EDGE, 1);
        g.fillRect(x + 2, y + 7, 1, 3);
    }
    g.fillStyle(LED, 1);
    g.fillRect(W - 14, y + 7, 5, 5);
}

function pipeTexturesReady(scene) {
    return scene.textures?.exists?.('pipe-top') && scene.textures?.exists?.('pipe-bottom');
}

function removePipeTextures(scene) {
    for (const key of ['pipe-top', 'pipe-bottom']) {
        if (scene.textures?.exists?.(key)) scene.textures.remove(key);
    }
}

export function ensurePipeTextures(scene) {
    if (pipeTexturesReady(scene)) return;
    createPipeSprites(scene);
}

export function createPipeSprites(scene) {
    if (pipeTexturesReady(scene)) return;
    removePipeTextures(scene);

    const gTop = scene.add.graphics({ x: 0, y: 0 });
    gTop.setVisible(false);
    drawStack(gTop, 0, H - CAP_H, true);
    drawAmpHead(gTop, H - CAP_H);
    gTop.generateTexture('pipe-top', W, H);
    gTop.destroy();

    const gBot = scene.add.graphics({ x: 0, y: 0 });
    gBot.setVisible(false);
    drawAmpHead(gBot, 0);
    drawStack(gBot, CAP_H, H, false);
    gBot.generateTexture('pipe-bottom', W, H);
    gBot.destroy();
}
