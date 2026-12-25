import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\0').filter(f => f && !f.startsWith('.cache/') && f !== 'ESTRUCTURA.md' && existsSync(f) && (!/\.env($|\.)/.test(f) || f === '.env.example')).sort();
const output = [
  '# Índice de ' + (existsSync('src/index.ts') ? 'Magelina Backend' : 'Magelina Dashboard'),
  '', 'Actualiza este índice desde la raíz con `node scripts/index-files.mjs`. Incluye los archivos del proyecto presentes en Git y los nuevos visibles para Git. Omite la caché local, los archivos de entorno privados, el propio índice y archivos ignorados.',
  '', '## Dónde trabajar', '',
  '- **domain** — Reglas y conceptos del negocio.',
  '- **application** — Casos de uso, coordinación y estado de la aplicación.',
  '- **infrastructure** — Persistencia, integraciones y servicios externos.',
  '- **presentation** — Entradas HTTP, comandos o interfaz de usuario.',
  '- **shared** — Contratos y utilidades comunes.',
  '', 'Busca primero la capa y después el tema. Por ejemplo, las reglas de salas están en [domain/voiceRooms](src/domain/voiceRooms/) y su interfaz en [presentation/voiceRooms](src/presentation/voiceRooms/).',
  '', '## Archivos por carpeta (' + files.length + ')',
];
const folders = new Map();
for (const f of files) {
  const folder = f.includes('/') ? f.slice(0, f.lastIndexOf('/')) : 'Raíz';
  if (!folders.has(folder)) folders.set(folder, []);
  folders.get(folder).push(f);
}
for (const [folder, entries] of folders) {
  output.push('', '### ' + folder, '');
  for (const f of entries) output.push('- [' + f.split('/').pop() + '](' + f.split('/').map(encodeURIComponent).join('/') + ')');
}
writeFileSync('ESTRUCTURA.md', output.join('\n') + '\n');
