import mongoose from 'mongoose';

const nftSchema = new mongoose.Schema({
  tokenId: { type: Number, required: true, unique: true },
  owner: { type: String, required: true, index: true },
  name: String,
  image: String,
  power: String,
  animation_url: String,
  isListed: { type: Boolean, default: false }, // Đang bán hay không?
  price: { type: String, default: "0" }        // Giá bán (lưu dạng String vì Wei rất lớn)
});

export const NFT = mongoose.model('NFT', nftSchema);