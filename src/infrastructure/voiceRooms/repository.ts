import mongoose from 'mongoose';
import { hasCode } from '../../shared/types/errors.js';
import { defaults, type RoomPolicy } from '../../domain/voiceRooms/policy.js';

export const VoicePolicy = mongoose.model('VoicePolicy', new mongoose.Schema({
  _id: String, enabled: Boolean, lobbyId: String, limit: Number, version: Number, updatedBy: String,
}, { timestamps: true }));

export const TemporaryRoom = mongoose.model('TemporaryRoom', new mongoose.Schema({
  _id: { type: String, required: true },
  guildId: { type: String, required: true, index: true },
  channelId: { type: String, required: true, unique: true },
  ownerKey: { type: String, unique: true, sparse: true },
  privacy: { type: String, enum: ['open', 'locked', 'private'], default: 'open' },
  guests: { type: [String], default: [] },
  emptySince: { type: Number, default: null },
}));

export async function loadPolicy(id: string): Promise<RoomPolicy> {
  const row = await VoicePolicy.findById(id).lean();
  return row ? { enabled: row.enabled ?? false, lobbyId: row.lobbyId ?? null,
    limit: row.limit ?? defaults.limit, version: row.version ?? 0 } : defaults;
}

export async function savePolicy(id: string, updatedBy: string, policy: RoomPolicy) {
  const { version, ...fields } = policy;
  try {
    const row = await VoicePolicy.findOneAndUpdate({ _id: id, version },
      { $set: { ...fields, updatedBy }, $inc: { version: 1 } }, { upsert: version === 0, new: true });
    return row ? { ...fields, version: version + 1 } : null;
  } catch (error) {
    if (hasCode(error, 11000)) return null;
    throw error;
  }
}

export function findOwned(guildId: string, userId: string) {
  const key = guildId + ':' + userId;
  return TemporaryRoom.findOne({ guildId, $or: [{ ownerKey: key }, { _id: key, ownerKey: { $exists: false } }] }).lean();
}
