/** Riffbec, dessiné à part : il sert aussi au mode sans fin et à l'icône. Une lettre par pixel. */

export const RIFFBEC = {
    lignes: [
        '...........r................',
        '...........rr..r............',
        '............rr.rr..r........',
        '............rRrrRr.rr.......',
        '............rRRrRRrrRr......',
        '.............RRRRRRRRr......',
        '............kkkkkkkkkk......',
        '...........kbbbbbbbbbbk.....',
        '..........kbbbbbbbwwwbbk....',
        '..........kbbbbbbwwwwwbkggg.',
        '.........kbbbbbbbwwkkwbkgggg',
        '........kbbbbbbbbwwkkwbkGGGG',
        'k......kbbbbbbbbbbwwwbbkGG..',
        'kk...kkbbbbbbbbbbbbbbbbk....',
        'kbkkkbbbbbbbbbbbbbbbbbbk....',
        '.kbbbbbbbbbbbbbbbbsbsbk.....',
        '..kkbbbbbbbbbbbbbbbbbbk.....',
        '....kbbbbbbbbbbbbbbbbk......',
        '.....kbbbbbbbbbbbbbbk.......',
        '......kkbbbbbbbbbbkk........',
        '........kkkkkkkkkk..........',
        '..........g...g.............',
    ],
    palette: {
        k: '#0b0710',
        b: '#3b2f5c',
        w: '#f5f0ff',
        r: '#ff2e4d',
        R: '#ff8a3d',
        g: '#ffc83d',
        G: '#d98e16',
        s: '#c8c8d8',
    },
};

/** L'aile de Riffbec, posée sur le corps selon le moment du battement. */
export const AILES = {
    haut: {
        x: 4,
        y: 1,
        lignes: [
            '..vv......',
            '.vVVv.....',
            '.vVVVv....',
            '..vVVVv...',
            '...vVVVv..',
            '....vvvvv.',
        ],
    },
    milieu: {
        x: 6,
        y: 12,
        lignes: ['.vvvvvvv.', 'vVVVVVVVv', 'vVVVVVVV.', '.VVVVVV..', '..vvvvv..'],
    },
    bas: {
        x: 6,
        y: 13,
        lignes: ['vvvvvvvv.', '.vVVVVv..', '..vVVVv..', '...vVVv..', '....vvv..', '.....v...'],
    },
};
export const PALETTE_AILES = { v: '#5a4a8a', V: '#7f6bbd' };
