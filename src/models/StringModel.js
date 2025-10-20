import mongoose from "mongoose";

const propertiesSchema = new mongoose.Schema({
  length: { type: Number, required: true },
  is_palindrome: { type: Boolean, required: true },
  unique_characters: { type: Number, required: true },
  word_count: { type: Number, required: true },
  sha256_hash: { type: String, required: true },
  character_frequency_map: { type: mongoose.Schema.Types.Mixed, required: true },
}, { _id: false });

const stringSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true }, // same as sha256_hash
  value: { type: String, required: true },
  properties: { type: propertiesSchema, required: true },
  created_at: { type: Date, default: () => new Date().toISOString() },
});

export default mongoose.model("StringData", stringSchema);
