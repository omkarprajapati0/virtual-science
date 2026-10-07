import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { networkInterfaces } from 'node:os';

// A stable, random local-only secret keeps test logins valid across restarts.
const directory = new URL('../server/.local/', import.meta.url);
await mkdir(directory, { recursive: true, mode: 0o700 });
const secretFile = new URL('session-secret', directory);
let secret;
try { secret = (await readFile(secretFile, 'utf8')).trim(); }
catch (error) {
  if (error.code !== 'ENOENT') throw error;
  secret = randomBytes(48).toString('hex');
  await writeFile(secretFile, secret, { mode: 0o600, flag: 'wx' });
}
process.env.JWT_SECRET ||= secret;
process.env.PORT ||= '5056';
const address = Object.values(networkInterfaces()).flat().find(item => item?.family === 'IPv4' && !item.internal && item.address.startsWith('192.168.'))?.address;
if (address) console.log(`Open http://${address}:${process.env.PORT}/ on a phone connected to the same Wi-Fi.`);
await import('../server/server.js');
