import React, { useState, useEffect } from 'react';
import { createWalletClient, custom, formatEther } from 'viem';
import { sepolia } from 'viem/chains';
import marketplaceAddress from '../../constants/marketplaceAddress.json';
import Marketplace_Artifact from '../../constants/artifacts/contracts/Marketplace.sol/Marketplace.json';
import ItemViewer3D from './ItemViewer3D';
const marketplaceAbi = Marketplace_Artifact.abi;

function Marketplace() {
  const [items, setItems] = useState([]);
  const [isBuying, setIsBuying] = useState(false);

  // Load danh sách hàng từ API Backend
  const fetchMarketplace = async () => {
    const res = await fetch('http://localhost:3000/api/marketplace');
    const result = await res.json();
    if (result.success) setItems(result.data);
  };

  useEffect(() => {
    fetchMarketplace();
    // Cứ 10 giây cập nhật chợ 1 lần để xem có hàng mới không
    const interval = setInterval(fetchMarketplace, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleBuy = async (item) => {
    try {
      setIsBuying(true);
      const walletClient = createWalletClient({ chain: sepolia, transport: custom(window.ethereum) });
      const [account] = await walletClient.requestAddresses();

      // Giao dịch mua: Gửi đúng số ETH tương ứng với giá bán
      const hash = await walletClient.writeContract({
        address: marketplaceAddress.address,
        abi: marketplaceAbi,
        functionName: 'buyItem',
        args: [item.tokenId],
        value: BigInt(item.price), // Tiền gửi kèm theo
        account
      });

      alert(`Giao dịch mua #${item.tokenId} đã gửi! Chờ xác nhận...`);
    } catch (error) {
      console.error(error);
      alert("Mua thất bại: " + (error.shortMessage || "Giao dịch bị từ chối"));
    } finally {
      setIsBuying(false);
    }
  };

  return (
    <div style={{ padding: '20px', backgroundColor: '#f0f4f8', borderRadius: '12px', marginTop: '30px' }}>
      <h2 style={{ color: '#007bff' }}>🛒 Chợ Vật Phẩm 3D</h2>
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        {items.map((item, index) => (
            <div key={index} style={{ border: '1px solid #bee3f8', padding: '15px', borderRadius: '12px', backgroundColor: '#fff', width: '240px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
              
              {/* TRÌNH DIỄN 3D - Lưu ý truyền đủ 3 props quan trọng */}
              <ItemViewer3D 
                animationUrl={item.animation_url || item.animationUrl} // Phòng thủ cả 2 cách đặt tên
                fallbackImage={item.image} 
                power={item.power || 0} 
              />

              <div style={{ textAlign: 'center', marginTop: '12px' }}>
                <h3 style={{ margin: '5px 0', fontSize: '16px', color: '#333' }}>{item.name || "Vật phẩm chưa đặt tên"}</h3>
                <p style={{ fontSize: '14px', color: '#666', margin: '0' }}>SMC: {item.power || 0}</p>
                <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#28a745', margin: '10px 0' }}>
                  {formatEther(item.price || "0")} ETH
                </p>
                
                <button 
                  onClick={() => handleBuy(item)}
                  disabled={isBuying}
                  style={{ 
                    width: '100%', 
                    padding: '10px', 
                    backgroundColor: isBuying ? '#ccc' : '#007bff', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '6px', 
                    cursor: isBuying ? 'not-allowed' : 'pointer',
                    transition: '0.3s'
                  }}
                >
                  {isBuying ? "Đang xử lý..." : "Mua Ngay"}
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default Marketplace;