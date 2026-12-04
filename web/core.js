export const ROM_SHA256 = '46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6';
export const TABLE = 0x29f2;
export const signed16 = value => (value << 16) >> 16;
export function calcSine(rom, angle) {
  const a = angle & 0xff;
  return { sine: rom.getInt16(TABLE + a * 2, false), cosine: rom.getInt16(TABLE + (a + 64) * 2, false) };
}
// The six 68000 instructions update only the low words; CCR is outside this API.
export function calcSineRegisters(rom, d0, d1) {
  const { sine, cosine } = calcSine(rom, d0);
  return { d0: ((d0 & 0xffff0000) | (sine & 0xffff)) >>> 0,
           d1: ((d1 & 0xffff0000) | (cosine & 0xffff)) >>> 0 };
}
export async function identify(buffer) {
  if (buffer.byteLength !== 524288) throw new Error('Este marco aceita somente a ROM descompactada de 512 KiB.');
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  const sha = [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, '0')).join('');
  if (sha !== ROM_SHA256) throw new Error('Revisão diferente da ROM validada. Nenhum endereço foi aplicado.');
  const bytes = new Uint8Array(buffer);
  const text = (start, end) => new TextDecoder('ascii').decode(bytes.slice(start, end)).trim();
  return { sha, title: text(0x150, 0x180), console: text(0x100, 0x110) };
}
