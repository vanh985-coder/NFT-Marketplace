// src/indexer.js
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import "dotenv/config";

import { NFT } from "./models/NFT.js";
import { startBlockchainListener } from "./src/services/blockchainSync.js";

const app = express();
app.use(cors());
app.use(express.json());

// Kết nối CSDL
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Đã kết nối MongoDB thành công!");

    // Chỉ khi DB kết nối thành công, mới khởi động Bot quét Blockchain
    startBlockchainListener();
  })
  .catch((err) => {
    console.error("❌ Lỗi kết nối MongoDB:", err);
    process.exit(1); // Chết DB thì dừng luôn toàn bộ hệ thống
  });

// API Routes
app.get("/api/inventory/:address", async (req, res) => {
  try {
    const userNfts = await NFT.find({
      owner: { $regex: new RegExp(`^${req.params.address}$`, "i") },
    });
    res.json({ success: true, data: userNfts });
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi Server" });
  }
});

// API: Lấy tất cả vật phẩm đang treo bán trên chợ
app.get('/api/marketplace', async (req, res) => {
  try {
    // Tìm tất cả NFT có isListed là true
    const listedNfts = await NFT.find({ isListed: true });

    res.json({
      success: true,
      data: listedNfts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi lấy dữ liệu chợ" });
  }
});
// Khởi động Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🌍 API Server đang chạy tại cổng http://localhost:${PORT}`);
});
