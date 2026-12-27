// Alat untuk aset milik proyek (proyek/aset/*.js): export default (sd) => { sd.aset('id', {...}, (k, o) => {...}); sd.dunia(...); sd.klip(...) }
import { aset, dunia } from './registry.js'; import { gelap, terang, campur } from '../environment_builder/kit.js'; import * as bantu from '../../database/objects/bantu.js'; import { klip } from '../../database/character_animations/klip.js'; import { PEGANG, SKALA } from '../../database/character_interactions/interaksi.js'; import { PEMERAN } from '../../database/characters_2d/pemeran.js';
export const alat = { aset, dunia, klip, gelap, terang, campur, ...bantu, PEGANG, SKALA, PEMERAN };
export const pasangTambahan = (L) => L.forEach(f => f(alat));
