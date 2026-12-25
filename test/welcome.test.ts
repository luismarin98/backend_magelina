import test from 'node:test';
import assert from 'node:assert/strict';
import { greeting, initialWelcome, InvalidWelcome, welcomeFrom } from '../src/domain/welcome/greeting.js';
import { welcomeMember } from '../src/application/welcome/welcomeMember.js';

const arrival = { userId: '12', username: 'Luis', organization: 'Sol', memberCount: 40, bot: false, joinedAt: Date.now() };
const config = { ...initialWelcome, enabled: true, channelId: '123456789012345678' };

test('validación de plantilla, versión y destino', () => {
  assert.deepEqual(welcomeFrom(config), config);
  for (const patch of [{ channelId: null }, { version: -1 }, { channelId: 'abc' }, { message: '{bad}' }, { message: ' ' }, { message: 'a'.repeat(1001) }])
    assert.throws(() => welcomeFrom({ ...config, ...patch }), InvalidWelcome);
  assert.equal(greeting('{user} {username} {organization} {memberCount}', arrival), '<@12> Luis Sol 40');
  assert.ok(greeting('{organization}'.repeat(60), { ...arrival, organization: 'a'.repeat(90) }).length <= 2000);
});

test('ignora bots, sincronizaciones, duplicados y gremios sin activar', async () => {
  const output: string[] = [];
  const ports = { load: async () => config, claim: async () => true,
    publish: async (id: string, content: string) => { output.push(id + content); } };
  await welcomeMember({ ...arrival, bot: true }, ports);
  await welcomeMember({ ...arrival, joinedAt: 1 }, ports);
  await welcomeMember(arrival, { ...ports, load: async () => initialWelcome });
  await welcomeMember(arrival, { ...ports, claim: async () => false });
  assert.equal(output.length, 0);
  await welcomeMember(arrival, ports);
  assert.deepEqual(output, [config.channelId + '¡Bienvenido, <@12>! Ya somos 40 en Sol.']);
});
