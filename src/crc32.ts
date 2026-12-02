export default function crc32(value: string): string {
  let crc = 0xffffffff;
  for (let i = 0; i < value.length; i += 1) {
    crc ^= value.charCodeAt(i);
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

// Self-check: crc32('123456789') === 'cbf43926'.
if (process.env.NODE_ENV === 'test') {
  if (crc32('123456789') !== 'cbf43926') throw new Error('CRC32 self-check failed');
}
