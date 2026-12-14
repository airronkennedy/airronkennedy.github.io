// Package C kit index for heroes. register(registerKind) registers each kit under its tower id (base.kind is the family:
// taren and idra share "proj", so the core should resolve hooks by tower id first, then by kind).
import ilsabet from './ilsabet.js';
import maera from './maera.js';
import selka from './selka.js';
import thael from './thael.js';
export const KITS = { ilsabet, maera, selka, thael };
export function register(registerKind) { for (const k of Object.values(KITS)) registerKind(k.id, k); return Object.keys(KITS); }
