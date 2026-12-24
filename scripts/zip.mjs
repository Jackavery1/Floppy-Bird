/** Archive ZIP minimale (noms UTF-8, compression deflate), sans dépendance. */
import zlib from 'node:zlib';

const TABLE_CRC = Uint32Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
});

/** @param {Uint8Array} octets */
export function crc32(octets) {
    let c = 0xffffffff;
    for (const octet of octets) c = TABLE_CRC[(c ^ octet) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
}

/** Date fixe (1er janvier 2026) : deux fabrications identiques donnent le même fichier. */
const DATE_DOS = ((2026 - 1980) << 9) | (1 << 5) | 1;
const UTF8 = 0x0800;

/** @param {{ nom: string, contenu: Buffer }[]} fichiers @returns {Buffer} */
export function creerZip(fichiers) {
    const locaux = [];
    const centraux = [];
    let position = 0;
    for (const { nom, contenu } of fichiers) {
        const chemin = Buffer.from(nom, 'utf8');
        const comprime = zlib.deflateRawSync(contenu, { level: 9 });
        const commun = Buffer.alloc(26);
        commun.writeUInt16LE(20, 0);
        commun.writeUInt16LE(UTF8, 2);
        commun.writeUInt16LE(8, 4);
        commun.writeUInt16LE(DATE_DOS, 8);
        commun.writeUInt32LE(crc32(contenu), 10);
        commun.writeUInt32LE(comprime.length, 14);
        commun.writeUInt32LE(contenu.length, 18);
        commun.writeUInt16LE(chemin.length, 22);

        locaux.push(Buffer.from('PK\x03\x04', 'latin1'), commun, chemin, comprime);
        const fin = Buffer.alloc(14);
        fin.writeUInt32LE(position, 10);
        centraux.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), commun, fin, chemin);
        position += 30 + chemin.length + comprime.length;
    }
    const index = Buffer.concat(centraux);
    const cloture = Buffer.alloc(22);
    cloture.write('PK\x05\x06', 0, 'latin1');
    cloture.writeUInt16LE(fichiers.length, 8);
    cloture.writeUInt16LE(fichiers.length, 10);
    cloture.writeUInt32LE(index.length, 12);
    cloture.writeUInt32LE(position, 16);
    return Buffer.concat([...locaux, index, cloture]);
}
