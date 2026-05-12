import React, { useState } from "react";
import {
  createWalletClient,
  createPublicClient,
  custom,
  parseEther,
} from "viem";
import { sepolia } from "viem/chains";
import ItemViewer3D from "./ItemViewer3D";
// Kéo các file cấu hình và ABI vào
import nftAddress from "../../constants/contractAddress.json";
import marketplaceAddress from "../../constants/marketplaceAddress.json";
import PTIT_NFT_Artifact from "../../constants/artifacts/contracts/PTIT_NFT.sol/PTIT_NFT.json";
import Marketplace_Artifact from "../../constants/artifacts/contracts/Marketplace.sol/Marketplace.json";

const nftAbi = PTIT_NFT_Artifact.abi;
const marketplaceAbi = Marketplace_Artifact.abi;

function PlayerInventory() {
  const [nfts, setNfts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [txStatus, setTxStatus] = useState("");

  const walletClient = createWalletClient({
    chain: sepolia,
    transport: custom(window.ethereum),
  });

  // API load rương đồ từ Backend (Giữ nguyên)
  const loadInventory = async () => {
    try {
      setIsLoading(true);
      const [ownerAddress] = await walletClient.requestAddresses();
      const response = await fetch(
        `http://localhost:3000/api/inventory/${ownerAddress}`,
      );
      const result = await response.json();
      if (result.success) setNfts(result.data);
    } catch (error) {
      console.error("Lỗi:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // HÀM MỚI: XỬ LÝ 2 GIAO DỊCH (APPROVE & LIST)
  const handleListForSale = async (tokenId) => {
    try {
      // 1. Hỏi người dùng muốn bán giá bao nhiêu
      const priceInput = prompt("Nhập giá bán (ETH):", "0.05");
      if (!priceInput) return; // Người dùng ấn Cancel

      const priceInWei = parseEther(priceInput);
      const [account] = await walletClient.requestAddresses();

      // 2. Giao dịch 1: Cấp quyền (Approve)
      setTxStatus(
        `Đang xin quyền hệ thống để bán vật phẩm #${tokenId}... (Vui lòng xác nhận trên ví)`,
      );
      const approveHash = await walletClient.writeContract({
        address: nftAddress.address,
        abi: nftAbi,
        functionName: "approve",
        args: [marketplaceAddress.address, tokenId], // Cho phép Chợ thao tác với Token này
        account,
      });

      // Tạo publicClient để đợi giao dịch hoàn tất trên mạng lưới
      const publicClient = createPublicClient({
        chain: sepolia,
        transport: custom(window.ethereum),
      });

      setTxStatus("Đang đợi mạng lưới xác nhận quyền (Approve)...");
      await publicClient.waitForTransactionReceipt({ hash: approveHash });

      setTxStatus(
        "Đã cấp quyền! Đang đẩy lệnh đưa lên kệ hàng... (Xác nhận ví lần 2)",
      );

      // 3. Giao dịch 2: Rao bán (List Item)
      const listHash = await walletClient.writeContract({
        address: marketplaceAddress.address,
        abi: marketplaceAbi,
        functionName: "listItem",
        args: [tokenId, priceInWei],
        account,
      });

      setTxStatus(
        `✅ Đã đưa vật phẩm #${tokenId} lên chợ thành công! (Giá: ${priceInput} ETH)`,
      );
    } catch (error) {
      console.error(error);
      setTxStatus(`❌ Lỗi: ${error.shortMessage || "Giao dịch bị từ chối"}`);
    }
  };

  return (
    <div
      style={{
        padding: "20px",
        border: "2px solid #673ab7",
        borderRadius: "12px",
      }}
    >
      <h2>🎒 Rương Đồ 3D</h2>

      <button
        onClick={loadInventory}
        disabled={isLoading}
        style={{
          padding: "10px",
          backgroundColor: "#673ab7",
          color: "white",
          border: "none",
          cursor: "pointer",
          borderRadius: "4px",
        }}
      >
        {isLoading ? "Đang truy xuất CSDL... ⏳" : "Tải lại Rương Đồ"}
      </button>

      {/* Hiển thị trạng thái giao dịch */}
      {txStatus && (
        <p style={{ color: "#d32f2f", fontWeight: "bold" }}>{txStatus}</p>
      )}

      <div
        style={{
          display: "flex",
          gap: "15px",
          flexWrap: "wrap",
          marginTop: "20px",
        }}
      >
        {nfts.map((item, index) => (
          <div
            key={index}
            style={{
              border: "1px solid #ddd",
              padding: "10px",
              borderRadius: "12px",
              width: "220px",
              backgroundColor: "#f9f9f9",
            }}
          >
            {/* Nếu đang bán thì hiện nhãn */}
            {item.isListed && (
              <span
                style={{
                  position: "absolute",
                  top: 5,
                  right: 5,
                  background: "red",
                  color: "white",
                  fontSize: "10px",
                  padding: "2px 5px",
                  borderRadius: "3px",
                }}
              >
                Đang rao bán
              </span>
            )}

            {/* KHU VỰC HIỂN THỊ 3D */}
            {console.log("PlayerInventory rendering item:", item) || <ItemViewer3D
  animationUrl={item.animation_url || item.animationUrl}
  fallbackImage={item.image}
  power={item.power}
/>}

            <div style={{ textAlign: "center", marginTop: "10px" }}>
              <h4 style={{ margin: "5px 0" }}>{item.name}</h4>
              <p style={{ color: "#d32f2f", fontWeight: "bold" }}>
                SMC: {item.power}
              </p>

              {!item.isListed && (
                <button
                  onClick={() => handleListForSale(item.tokenId)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    backgroundColor: "#ff9800",
                    border: "none",
                    color: "white",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  Đăng Bán
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PlayerInventory;
