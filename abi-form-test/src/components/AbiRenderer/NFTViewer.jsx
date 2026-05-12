import React, { useState } from 'react';
import { createPublicClient, http } from 'viem';
import { sepolia } from 'viem/chains';

import contractAddress from '../../constants/contractAddress.json';
import PTIT_NFT_Artifact from '../../constants/artifacts/contracts/PTIT_NFT.sol/PTIT_NFT.json';

const abi = PTIT_NFT_Artifact.abi;

function NFTViewer() {
  const [tokenId, setTokenId] = useState('');
  // Thay thế imageUrl bằng state lưu toàn bộ object metadata
  const [metadata, setMetadata] = useState(null); 
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleViewNFT = async () => {
    if (!tokenId) return alert("Hãy nhập ID của NFT!");
    
    setIsLoading(true);
    setError('');
    setMetadata(null); // Xóa data của NFT cũ hiển thị trên màn hình

    try {
      const publicClient = createPublicClient({
        chain: sepolia,
        transport: http(import.meta.env.VITE_SEPOLIA_RPC_URL || "https://rpc.sepolia.org") 
      });

      console.log(`Đang truy vấn ID: ${tokenId}...`);

      // 1. Đọc Link JSON từ Blockchain
      const uri = await publicClient.readContract({
        address: contractAddress.address,
        abi: abi,
        functionName: 'tokenURI',
        args: [BigInt(tokenId)],
      });

      // 2. Chuyển link ipfs:// của file JSON thành HTTP
      const metadataGatewayUrl = uri.startsWith('ipfs://') 
        ? uri.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/') 
        : uri;


      // 3. TẢI FILE JSON VỀ BẰNG LỆNH FETCH
      const response = await fetch(metadataGatewayUrl);
      if (!response.ok) throw new Error("Không thể tải Metadata từ IPFS");
      
      const data = await response.json(); // Biến file text thành Object Javascript
      
      // 4. Biến đổi cái link ảnh NẰM TRONG file JSON thành link HTTP
      if (data.image && data.image.startsWith('ipfs://')) {
        data.image = data.image.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/');
      }

      // 5. Lưu toàn bộ dữ liệu xịn này vào State
      setMetadata(data);

    } catch (err) {
      console.error(err);
      setError("Không tìm thấy NFT hoặc bị lỗi mạng/IPFS Gateway!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ border: '2px solid #28a745', padding: '20px', borderRadius: '8px', marginTop: '20px' }}>
      <h2>🔍 Kho Đồ GameFi</h2>
      
      <div style={{ marginBottom: '15px' }}>
        <input 
          type="number" 
          placeholder="Nhập ID vật phẩm..." 
          value={tokenId}
          onChange={(e) => setTokenId(e.target.value)}
          style={{ padding: '8px', fontSize: '16px', marginRight: '10px', width: '200px' }}
        />
        <button 
          onClick={handleViewNFT}
          disabled={isLoading}
          style={{ padding: '8px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', cursor: 'pointer' }}
        >
          {isLoading ? 'Đang lục kho...' : 'Xem Chỉ Số'}
        </button>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {/* Hiển thị Giao diện Thông số Vật phẩm */}
      {metadata && (
        <div style={{ marginTop: '20px', display: 'flex', gap: '20px', backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px' }}>
          
          {/* Cột 1: Hiển thị Ảnh */}
          <div style={{ flex: 1 }}>
             <img 
              src={metadata.image} 
              alt={metadata.name} 
              style={{ width: '100%', borderRadius: '8px', border: '1px solid #ddd' }} 
            />
          </div>

          {/* Cột 2: Hiển thị Tên và Chỉ số */}
          <div style={{ flex: 2 }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>{metadata.name}</h3>
            <p style={{ color: '#666', fontStyle: 'italic' }}>{metadata.description}</p>
            
            <hr />
            <h4>Chỉ số chiến đấu:</h4>
            <ul style={{ listStyleType: 'none', padding: 0 }}>
              {/* Vòng lặp duyệt qua mảng attributes trong file JSON */}
              {metadata.attributes && metadata.attributes.map((attr, index) => (
                <li key={index} style={{ marginBottom: '8px', fontSize: '18px' }}>
                  <strong>{attr.trait_type}:</strong> <span style={{ color: '#d32f2f', fontWeight: 'bold' }}>{attr.value}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>
      )}
    </div>
  );
}

export default NFTViewer;