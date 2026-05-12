import mongoose from 'mongoose';

const syncStateSchema = new mongoose.Schema({
  contractAddress: { type: String, required: true, unique: true },
  lastSyncedBlock: { type: Number, required: true }
});

export const SyncState = mongoose.model('SyncState', syncStateSchema);