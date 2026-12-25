import test from 'node:test';
import assert from 'node:assert/strict';
import { PermissionFlagsBits as P, OverwriteType } from 'discord.js';
import { canTransfer, ownsRoom, parseAction } from '../src/domain/voiceRooms/ownership.js';
import { matches, roomRules } from '../src/infrastructure/voiceRooms/overwrites.js';

test('solo el titular actual del gremio puede modificar su canal', () => {
  const record = { _id: 'g:a', guildId: 'g', channelId: 'c' };
  assert.ok(ownsRoom(record, 'g', 'a', 'c'));
  assert.ok(!ownsRoom(record, 'g', 'b', 'c'));
  assert.ok(!ownsRoom(record, 'g', 'a', 'd'));
  assert.ok(!ownsRoom(record, 'h', 'a', 'c'));
  const moved = { ...record, ownerKey: 'g:b' };
  assert.ok(!ownsRoom(moved, 'g', 'a', 'c'));
  assert.ok(ownsRoom(moved, 'g', 'b', 'c'));
});
test('transferencia solo a participantes libres y con sala abierta', () => {
  assert.ok(canTransfer('open', 'b', 'a', ['b'], false));
  assert.ok(!canTransfer('private', 'b', 'a', ['b'], false));
  assert.ok(!canTransfer('open', 'b', 'a', [], false));
  assert.ok(!canTransfer('open', 'b', 'a', ['b'], true));
});
test('valida aforo, nombre y lista de invitados', () => {
  assert.equal(parseAction({ action: 'edit', limit: 9, name: 'Sala' }, 8), null);
  assert.equal(parseAction({ action: 'edit', limit: 2, name: ' ' }, 8), null);
  assert.equal(parseAction({ action: 'access', mode: 'private', guests: ['abc'] }, 8), null);
  assert.deepEqual(parseAction({ action: 'edit', name: ' Cine ', limit: 2, guildId: 'otro' }, 8),
    { action: 'edit', name: 'Cine', limit: 2 });
});
test('las restricciones conservan permisos ajenos a voz y restauran la categoría', () => {
  const base = [{ id: 'role', type: OverwriteType.Role, allow: P.Connect | P.ViewChannel | P.Speak, deny: 0n }];
  const locked = roomRules(base, 'all', 'locked', ['owner']);
  assert.equal(locked.find(r => r.id === 'role')?.allow, P.Speak | P.ViewChannel);
  assert.equal(locked.find(r => r.id === 'all')?.deny, P.Connect);
  const hidden = roomRules(base, 'all', 'private', ['owner', 'bot', 'guest']);
  assert.equal(hidden.find(r => r.id === 'role')?.allow, P.Speak);
  assert.equal(hidden.find(r => r.id === 'guest')?.allow, P.Connect | P.ViewChannel);
  assert.ok(!matches(hidden, base));
  assert.ok(matches(roomRules(base, 'all', 'open', []), base));
});

import { manageRoom } from '../src/application/voiceRooms/manageRoom.js';
test('el caso de uso rechaza salas ajenas antes de escribir y respeta el límite', async () => {
  const room = { id: '1', maximum: 8, canEdit: true, canAccess: false, synchronized: true, mode: 'open' as const, people: [] };
  let writes = 0;
  const ports = { alreadyOwns: async () => false, present: () => false, apply: async () => { writes++; } };
  const edit = { action: 'edit', name: 'Cine', limit: 4, channelId: '1' };
  assert.equal((await manageRoom(undefined, 'u', edit, ports))?.status, 403);
  assert.equal((await manageRoom(room, 'u', { ...edit, channelId: '2' }, ports))?.status, 403);
  assert.equal((await manageRoom(room, 'u', { ...edit, limit: 10 }, ports))?.status, 400);
  assert.equal(writes, 0);
  await manageRoom(room, 'u', edit, ports);
  assert.equal(writes, 1);
});
