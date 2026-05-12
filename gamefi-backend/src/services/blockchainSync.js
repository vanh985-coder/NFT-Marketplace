// src/services/blockchainSync.js
import { createPublicClient, http, parseAbiItem } from "viem";
import { sepolia } from "viem/chains";
import fs from "fs";
import "dotenv/config";

import { NFT } from "../../models/NFT.js";
import { SyncState } from "../../models/SyncState.js";

// Đọc ABI (Từ thư mục abi-form-test)
const contractArtifact = JSON.parse(
  fs.readFileSync(
    "../abi-form-test/src/constants/artifacts/contracts/PTIT_NFT.sol/PTIT_NFT.json",
    "utf8",
  ),
);
const contractAddress = process.env.CONTRACT_ADDRESS;
const marketplaceArtifact = JSON.parse(fs.readFileSync('../abi-form-test/src/constants/artifacts/contracts/Marketplace.sol/Marketplace.json', 'utf8'));
const marketplaceAddress = process.env.MARKETPLACE_ADDRESS;


const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(process.env.ALCHEMY_RPC_URL),
});

async function processAndSaveNFT(tokenId, to, blockNumber) {
  // Trạm kiểm soát 1: Bắt tín hiệu
  
  try {
    // Gọi ngược lại Smart Contract để lấy link IPFS
    const tokenUri = await publicClient.readContract({
      address: contractAddress,
      abi: [parseAbiItem('function tokenURI(uint256) view returns (string)')],
      functionName: 'tokenURI',
      args: [tokenId]
    });


    // Bẻ khóa Gateway: Dùng dweb.link thay vì Pinata để chống chặn
    const gateways = [
      "https://gateway.pinata.cloud/ipfs/", // Cổng gốc, có dữ liệu nhanh nhất
      "https://dweb.link/ipfs/",            // Cổng dự phòng 1
      "https://ipfs.io/ipfs/",              // Cổng dự phòng 2
      "https://cloudflare-ipfs.com/ipfs/"   // Cổng dự phòng 3
    ];

    let metadata = null;
    let fetchSuccess = false;

    // Vòng lặp đi gõ cửa từng cổng
    for (const gateway of gateways) {
      const url = tokenUri.replace("ipfs://", gateway);
      
      try {
        const res = await fetch(url);
        if (res.ok) {
          metadata = await res.json();
          fetchSuccess = true;
          break; // Thành công thì thoát khỏi vòng lặp ngay
        } else {
          console.log(`⚠️ Cổng báo lỗi ${res.status}, chuyển sang cổng tiếp theo...`);
        }
      } catch (e) {
        console.log(`⚠️ Cổng không phản hồi, chuyển sang cổng tiếp theo...`);
      }
    }

    // Nếu gõ cửa tất cả các cổng đều thất bại
    if (!fetchSuccess) {
      throw new Error("Tất cả các cổng IPFS đều từ chối kết nối (Mạng IPFS đang nghẽn).");
    }

    // Bóc tách dữ liệu 3D (Lưu ý: Giữ nguyên định dạng ipfs:// trong DB để Frontend tự chọn cổng hiển thị)
    const animationUrl = metadata.animation_url || ""; 
    const imageUrl = metadata.image || "";

    // Lưu vào Database
    await NFT.findOneAndUpdate(
      { tokenId: Number(tokenId) }, // Tiêu chí tìm kiếm: Quét xem ID này có chưa?
      {
        owner: to,
        name: metadata.name,
        image: imageUrl,
        animation_url: animationUrl,
        power: metadata.attributes[0].value
      }, // Dữ liệu sẽ được ghi vào
      { 
        upsert: true, // Upsert (Update or Insert): Có rồi thì ghi đè, chưa có thì tạo mới
        new: true 
      }
    );


  } catch (error) {
    // Bắt mọi lỗi và in ra đỏ chót để phân tích
    console.error(`❌ [THẤT BẠI] Lỗi xử lý TokenID #${tokenId}:`, error.message);
  }
}

// Export hàm này để file main gọi
export async function startBlockchainListener() {
  console.log(`📡 Khởi động Trạm Radar...`);

  const state = await SyncState.findOne({ contractAddress });
  let startBlock = state ? BigInt(state.lastSyncedBlock + 1) : 10837550n;
  let currentBlock = await publicClient.getBlockNumber();

  if (startBlock <= currentBlock) {
    

    // Tách thành từng cụm nhỏ (batch) vì Alchemy bản Free giới hạn rất ngặt
    const BATCH_SIZE = 10n;
    for (let from = startBlock; from <= currentBlock; from += BATCH_SIZE) {
      const to =
        from + BATCH_SIZE - 1n > currentBlock
          ? currentBlock
          : from + BATCH_SIZE - 1n;

      try {
        const missedLogs = await publicClient.getLogs({
          address: contractAddress,
          event: parseAbiItem(
            "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
          ),
          fromBlock: from,
          toBlock: to,
        });

        for (const log of missedLogs) {
          if (log.args.from === "0x0000000000000000000000000000000000000000") {
            await processAndSaveNFT(
              log.args.tokenId,
              log.args.to,
              log.blockNumber,
            );
          }
        }

        // Nghỉ 0.5s để tránh lỗi Too Many Requests
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (err) {
        console.error(`Lỗi khi quét dải block ${from}-${to}:`, err.message);
      }
    }
  }

  console.log(
    `⚡ Đã đồng bộ xong. Chuyển sang chế độ Real-time giám sát mạng lưới...`,
  );
  publicClient.watchEvent({
    address: contractAddress,
    event: parseAbiItem(
      "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
    ),
    onLogs: async (logs) => {
      for (const log of logs) {
        if (log.args.from === "0x0000000000000000000000000000000000000000") {
          await processAndSaveNFT(
            log.args.tokenId,
            log.args.to,
            log.blockNumber,
          );
        }
      }
    },
  });
  console.log(`⚡ Bật radar giám sát Marketplace tại: ${marketplaceAddress}`);

  // 2. LẮNG NGHE EVENT TỪ MARKETPLACE
  publicClient.watchEvent({
    address: marketplaceAddress,
    // Bắt toàn bộ Event của Marketplace
    events: [
      parseAbiItem('event ItemListed(address indexed seller, uint256 indexed tokenId, uint256 price)'),
      parseAbiItem('event ItemSold(address indexed buyer, uint256 indexed tokenId, uint256 price)'),
      parseAbiItem('event ItemCanceled(address indexed seller, uint256 indexed tokenId)')
    ],
    onLogs: async (logs) => {
      for (const log of logs) {
        const eventName = log.eventName;
        const { tokenId, price, buyer } = log.args;

        try {
          if (eventName === 'ItemListed') {
            // Cập nhật Database: Đổi trạng thái thành Đang bán
            await NFT.findOneAndUpdate(
              { tokenId: Number(tokenId) }, 
              { isListed: true, price: price.toString() }
            );
          } 
          
          else if (eventName === 'ItemSold') {
            // Cập nhật Database: Đổi chủ sở hữu, tắt trạng thái bán, reset giá
            await NFT.findOneAndUpdate(
              { tokenId: Number(tokenId) }, 
              { owner: buyer, isListed: false, price: "0" }
            );
          } 
          
          else if (eventName === 'ItemCanceled') {
            console.log(`\n❌ [Chợ] Vật phẩm #${tokenId} đã bị gỡ khỏi kệ!`);
            // Cập nhật Database: Tắt trạng thái bán, reset giá
            await NFT.findOneAndUpdate(
              { tokenId: Number(tokenId) }, 
              { isListed: false, price: "0" }
            );
          }
        } catch (error) {
          console.error(`Lỗi cập nhật CSDL cho event ${eventName}:`, error);
        }
      }
    }
  });
  publicClient.watchContractEvent({
    address: marketplaceAddress,
    eventName: parseAbiItem('event ItemSold(address indexed buyer, uint256 indexed tokenId, uint256 price)'), // Đảm bảo tên này khớp với sự kiện trong Solidity
    onLogs: async (logs) => {
      for (const log of logs) {
        const { tokenId } = log.args;
        
        try {
          // Cách 1: Xóa hẳn khỏi Database (phổ biến cho Marketplace đơn giản)
          await NFT.deleteOne({ tokenId: Number(tokenId) });
          
          // Cách 2: Nếu bạn muốn giữ lại lịch sử, hãy cập nhật trạng thái:
          // await NFT.findOneAndUpdate({ tokenId: Number(tokenId) }, { isListed: false });

        } catch (error) {
          console.error(`❌ Lỗi cập nhật sau khi mua:`, error);
        }
      }
    }
  });
}

