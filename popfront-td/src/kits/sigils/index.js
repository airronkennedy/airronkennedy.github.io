// Package C kit index for sigils. register(registerKind) registers each kit under its tower id (base.kind is the family:
// taren and idra share "proj", so the core should resolve hooks by tower id first, then by kind).
import idra from './idra.js';
import miren from './miren.js';
import osha from './osha.js';
import ruen from './ruen.js';
export const KITS = { idra, miren, osha, ruen };
export function register(registerKind) { for (const k of Object.values(KITS)) registerKind(k.id, k); return Object.keys(KITS); }
