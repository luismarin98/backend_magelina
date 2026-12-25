import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanupDecision, defaults, parsePolicy } from '../src/domain/voiceRooms/policy.js';
import { enterLobby, roomQueue } from '../src/application/voiceRooms/enterLobby.js';

const lobby = '123456789012345678';
const policy = { ...defaults, enabled: true, lobbyId: lobby };
test('activación exige canal y límites válidos', () => {
  assert.deepEqual(parsePolicy(defaults), defaults);
  assert.deepEqual(parsePolicy(policy), policy);
  for (const patch of [{ limit: 0 }, { limit: 100 }, { limit: 2.5 }, { lobbyId: null }, { version: -1 }])
    assert.equal(parsePolicy({ ...policy, ...patch }), null);
});
test('la limpieza espera un minuto y se reinicia cuando vuelve alguien', () => {
  assert.equal(cleanupDecision(false, null, 100), 'start');
  assert.equal(cleanupDecision(false, 100, 60099), 'keep');
  assert.equal(cleanupDecision(true, 100, 60100), 'reset');
  assert.equal(cleanupDecision(false, 100, 60100), 'delete');
});
test('el acceso se serializa y reutiliza sala sin mover a quien se fue', async () => {
  let existing: string | null = null, count = 0, moves = 0;
  const ports = {
    existing: async () => existing,
    create: async (limit: number) => { assert.equal(limit, 8); count++; return existing = 'room'; },
    stillInLobby: () => true,
    move: async (id: string) => { assert.equal(id, 'room'); moves++; },
  };
  await enterLobby({ ...policy, enabled: false }, lobby, ports);
  await enterLobby(policy, 'other', ports);
  assert.equal(count, 0);
  const queue = roomQueue();
  await Promise.all([1, 2].map(() => queue('member', () => enterLobby(policy, lobby, ports))));
  assert.equal(count, 1);
  assert.equal(moves, 2);
  let checks = 0;
  await enterLobby(policy, lobby, { ...ports, stillInLobby: () => ++checks === 1 });
  assert.equal(moves, 2);
});
