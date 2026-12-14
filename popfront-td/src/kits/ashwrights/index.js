// Package C kit index for ashwrights. register(registerKind) registers each kit under its tower id (base.kind is the family:
// taren and idra share "proj", so the core should resolve hooks by tower id first, then by kind).
import grieve from './grieve.js';
import joryn from './joryn.js';
import orlan from './orlan.js';
import pell from './pell.js';
import talvek from './talvek.js';
import taren from './taren.js';
import tovik from './tovik.js';
import twen from './twen.js';
import ylaen from './ylaen.js';
export const KITS = { grieve, joryn, orlan, pell, talvek, taren, tovik, twen, ylaen };
export function register(registerKind) { for (const k of Object.values(KITS)) registerKind(k.id, k); return Object.keys(KITS); }
