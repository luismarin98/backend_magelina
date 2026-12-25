import { expeditionRoutes } from '../../application/adventure/expeditions.js';
import { worldRoutes, type WorldAccess } from './world.js';
import { economyRoutes } from '../../application/adventure/economy.js';
import { Router } from 'express';
import { AdventureCharacter } from '../../infrastructure/database/models/Adventure.js';
import { requireUser } from '../auth/routes.js';
import { object, version } from '../common/input.js';
import { characterAlias } from './routes.js';
import { workflowError } from '../../domain/workflow/rules.js';
import { hasCode } from '../../shared/types/errors.js';

function profession(value: unknown): 'hunter' | 'merchant' {
  if (value !== 'hunter' && value !== 'merchant') throw workflowError(400, 'Elige cazador o comerciante.');
  return value;
}
const dto = (character: any) => character ? ({ alias: character.alias, profession: character.profession ?? null, level: character.level, rank: character.rank, coins: character.coins, experience: character.experience, version: character.version, currentGuildId: character.currentGuildId ?? null, currentGuildName: character.currentGuildName ?? null }) : null;

export async function startAdventureCharacter(userId: string, alias: unknown, chosenProfession: unknown) {
  const fields = { alias: characterAlias(alias), profession: profession(chosenProfession) };
  let character = await AdventureCharacter.findOne({ userId });
  if (!character) {
    try { character = await AdventureCharacter.create({ userId, ...fields }); }
    catch (error) {
      if (!hasCode(error, 11000)) throw error;
      character = await AdventureCharacter.findOne({ userId });
    }
  }
  if (!character) throw workflowError(503, 'No se pudo confirmar tu personaje. Inténtalo de nuevo.');
  return character;
}

export function globalAdventureRoutes(world?: WorldAccess) {
  const router = Router();
  router.use(requireUser);
  router.use('/economy', economyRoutes(world));
  router.use('/expeditions', expeditionRoutes(world));
  router.use('/world', worldRoutes(world));
  router.get('/', async (req, res) => {
    const character = await AdventureCharacter.findOne({ userId: req.session.user!.id }).lean();
    res.json({ character: dto(character) });
  });
  router.post('/start', async (req, res) => {
    const input = object(req.body, ['alias', 'profession']);
    const character = await startAdventureCharacter(req.session.user!.id, input.alias, input.profession);
    res.json({ character: dto(character) });
  });
  router.patch('/character', async (req, res) => {
    const input = object(req.body, ['alias', 'profession', 'version']);
    const character = await AdventureCharacter.findOneAndUpdate({ userId: req.session.user!.id, version: version(input.version) }, {
      $set: { alias: characterAlias(input.alias), profession: profession(input.profession) }, $inc: { version: 1 },
    }, { new: true, runValidators: true });
    if (!character) throw workflowError(409, 'Tu personaje cambió o todavía no existe. Revisa sus datos antes de guardar.');
    res.json({ character: dto(character) });
  });
  return router;
}
