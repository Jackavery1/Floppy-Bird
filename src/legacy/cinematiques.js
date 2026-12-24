/**
 * Lecteur des films, sans dialogue. Chaque plan place ses objets puis les anime selon le temps
 * écoulé : aucune position ne dépend du nombre d'images par seconde. Une phrase, en bas, dit ce
 * qui se passe ; c'est la même que lisent les lecteurs d'écran.
 */
import { playNote, playSound } from '../audio.js';
import { DESIGN_TOKENS } from '../designTokens.js';
import { insecables } from '../i18n.js';
import { H, L, outils } from './filmOutils.js';
import { OUVERTURE } from './filmOuverture.js';
import { FINALE } from './filmFin.js';
import { AFFICHES, DEBARQUEMENTS } from './filmsBoss.js';
import { PASSAGES } from './filmsPassage.js';
import { RAPPELS } from './filmsRappel.js';
import { ARRIVEES } from './filmsPersonnages.js';

const FONDU_MS = 260;
const INVITE_MS = 2500;
/** Le dernier appui d'un combat ne doit pas sauter le début du film. */
const GARDE_MS = 450;
const BANDE_H = 46;

/** @typedef {import('./filmOutils.js').Plan} Plan */

function jouerSon(son) {
    if (typeof son === 'function') son();
    else if (Array.isArray(son)) playNote(...son);
    else playSound(son);
}

/** @type {Record<string, Plan[]>} */
export const CINEMATIQUES = {
    ouverture: OUVERTURE,
    ...ARRIVEES,
    ...DEBARQUEMENTS,
    ...AFFICHES,
    ...PASSAGES,
    final: FINALE,
    ...RAPPELS,
};

/**
 * @param {any} scene @param {Plan[]} plans
 * @param {{ onPlan?: (plan: Plan) => void, onFin: () => void }} suites
 */
export function jouerCinematique(scene, plans, { onPlan, onFin }) {
    const o = outils(scene);
    const voile = scene.add.rectangle(L / 2, H / 2, L + 40, H + 40, 0x000000).setDepth(90);
    const bande = scene.add
        .rectangle(L / 2, H - BANDE_H / 2, L + 40, BANDE_H, 0x0b0710, 0.88)
        .setDepth(91);
    const legende = scene.add
        .text(L / 2, H - BANDE_H / 2, '', {
            fontFamily: DESIGN_TOKENS.policeInterface,
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#ffffff',
            align: 'center',
            lineSpacing: 0,
            wordWrap: { width: L - 18 },
        })
        .setOrigin(0.5)
        .setDepth(92);
    const invite = scene.add
        .text(L - 8, H - 7, '▸', { fontFamily: DESIGN_TOKENS.policeInterface, fontSize: '11px' })
        .setOrigin(1, 0.5)
        .setDepth(92);
    let sons = [];
    let index = -1;
    let ms = 0;
    let animer = null;

    const finir = () => {
        o.vider();
        for (const objet of [voile, bande, legende, invite]) objet.destroy();
        animer = null;
        onFin();
    };
    const suivant = () => {
        o.vider();
        index++;
        ms = 0;
        if (index >= plans.length) return finir();
        animer = plans[index].creer(o, scene);
        animer(0, 0);
        sons = [...(plans[index].sons ?? [])].sort(([a], [b]) => a - b);
        const { sansBande = false, legende: phrase } = plans[index];
        legende.setText(insecables(phrase)).setVisible(!sansBande);
        // Une phrase longue, en anglais surtout, prend une troisième ligne : la bande s'agrandit.
        const haut = legende.getWrappedText(insecables(phrase)).length > 2 ? BANDE_H + 14 : BANDE_H;
        legende.setY(H - haut / 2);
        bande
            .setSize(L + 40, haut)
            .setPosition(L / 2, H - haut / 2)
            .setVisible(!sansBande);
        onPlan?.(plans[index]);
    };
    suivant();
    return {
        /** Un appui passe au plan suivant. */
        suivant: () => animer && ms > GARDE_MS && suivant(),
        passer: () => animer && finir(),
        /** Ferme le film sans passer à la suite. */
        arreter() {
            onFin = () => {};
            if (animer) finir();
        },
        avancer(delta) {
            if (!animer) return;
            const { duree } = plans[index];
            ms += delta;
            if (ms >= duree) return suivant();
            const part = ms / duree;
            animer(part, ms);
            while (sons.length && sons[0][0] <= part) jouerSon(sons.shift()[1]);
            // Rappelle, une fois la phrase lue, qu'un appui fait avancer l'histoire.
            const lu = bande.visible && ms > INVITE_MS;
            invite.setAlpha(lu ? 0.55 + 0.45 * Math.sin(ms / 220) : 0);
            voile.setAlpha(Math.max(1 - ms / FONDU_MS, 1 - (duree - ms) / FONDU_MS, 0));
        },
    };
}
