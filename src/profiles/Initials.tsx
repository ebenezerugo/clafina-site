import { PROFILES, type Part } from './profiles';
import { initialsOf } from './tokens';

const PARTS = new Map(Object.entries(PROFILES.global.names).map(([part, name]) => [name, part as Part]));

/**
 * The letters on a business's badge. A business of the stories is renamed for the visitor's country, so its letters are
 * worked out from its name and follow it; any other badge shows the letters it was given.
 */
export function Initials({ of, text }: { of: string; text: string }) {
  const part = PARTS.get(of);
  return part ? <span data-tk={`i:${part}`}>{initialsOf(of)}</span> : text;
}
