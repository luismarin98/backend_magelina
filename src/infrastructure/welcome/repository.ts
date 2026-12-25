import mongoose from 'mongoose';
import { initialWelcome, type Welcome } from '../../domain/welcome/greeting.js';
import { hasCode } from '../../shared/types/errors.js';

export const WelcomeSettings = mongoose.model('WelcomeSettings', new mongoose.Schema({
  _id: String, enabled: Boolean, channelId: String, message: String, version: Number, updatedBy: String,
}, { timestamps: true }));
export const WelcomeClaim = mongoose.model('WelcomeClaim', new mongoose.Schema({
  _id: String, createdAt: { type: Date, default: Date.now, expires: 3600 },
}));

export async function loadWelcome(guildId: string): Promise<Welcome> {
  const row = await WelcomeSettings.findById(guildId).lean();
  return { enabled: row?.enabled ?? false, channelId: row?.channelId ?? null,
    message: row?.message ?? initialWelcome.message, version: row?.version ?? 0 };
}

export async function storeWelcome(guildId: string, actorId: string, input: Welcome) {
  const { version, ...settings } = input;
  try {
    const row = await WelcomeSettings.findOneAndUpdate({ _id: guildId, version },
      { $set: { ...settings, updatedBy: actorId }, $inc: { version: 1 } },
      { upsert: version === 0, new: true });
    return row ? { ...settings, version: version + 1 } : null;
  } catch (error) {
    if (hasCode(error, 11000)) return null;
    throw error;
  }
}

export async function claimArrival(key: string) {
  try { await WelcomeClaim.create({ _id: key }); return true; }
  catch (error) {
    if (hasCode(error, 11000)) return false;
    throw error;
  }
}
