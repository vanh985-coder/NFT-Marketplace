import React, { useState } from 'react';

function GameItemGenerator({ onMetadataReady }) {
  const [file, setFile] = useState(null);
  const [itemName, setItemName] = useState('');
  const [itemPower, setItemPower] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleGenerate = async () => {
    if (!file || !itemName || !itemPower) return alert("Vui lòng điền đủ thông tin và chọn ảnh!");

    try {
      setIsProcessing(true);

      // ==========================================
      // API SỐ 1: ĐẨY FILE ẢNH (Dùng form-data)
      // ==========================================
      const formData = new FormData();
      formData.append("file", file);

      const imgRes = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_PINATA_JWT}`,
        },
        body: formData,
      });
      
      if (!imgRes.ok) throw new Error("Lỗi up ảnh lên Pinata");
      const imgData = await imgRes.json();
      const imageIpfsUri = `ipfs://${imgData.IpfsHash}`;

      // ==========================================
      // API SỐ 2: ĐẨY FILE JSON (Chuẩn ERC-721)
      // ==========================================
      
      // Pinata yêu cầu data JSON phải được bọc trong object có key là "pinataContent"
      const metadataPayload = {
        pinataContent: {
          name: itemName,
          description: "Vật phẩm rớt ra từ hệ thống GameFi PTIT",
          image: imageIpfsUri, // Link ảnh ở bước 1 được nhét vào đây
          attributes: [
            {
              trait_type: "Lực chiến",
              value: parseInt(itemPower)
            }
          ]
        },
        pinataMetadata: {
          name: `${itemName}-metadata.json` // Đặt tên file để dễ quản lý trên web Pinata
        }
      };

      const jsonRes = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
        method: "POST",
        headers: {
          "Content-Type": "application/json", // Chú ý header này khác với lúc up ảnh
          Authorization: `Bearer ${import.meta.env.VITE_PINATA_JWT}`,
        },
        body: JSON.stringify(metadataPayload),
      });

      if (!jsonRes.ok) throw new Error("Lỗi up JSON lên Pinata");
      const jsonData = await jsonRes.json();
      const metadataUri = `ipfs://${jsonData.IpfsHash}`;
      
      
      // Truyền cái link JSON này ra ngoài cho nút Mint
      onMetadataReady(metadataUri);

    } catch (error) {
      console.error(error);
      alert("Quá trình chế tạo thất bại!");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ padding: '15px', border: '1px solid #ccc', marginBottom: '20px' }}>
      <h3>🛠️ Xưởng Chế Tạo Vật Phẩm</h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '300px' }}>
        <input 
          type="text" 
          placeholder="Tên vật phẩm (VD: Kiếm Gỗ)" 
          value={itemName} 
          onChange={(e) => setItemName(e.target.value)} 
          style={{ padding: '8px' }}
        />
        
        <input 
          type="number" 
          placeholder="Chỉ số lực chiến (VD: 100)" 
          value={itemPower} 
          onChange={(e) => setItemPower(e.target.value)} 
          style={{ padding: '8px' }}
        />

        <input 
          type="file" 
          accept="image/*" 
          onChange={(e) => setFile(e.target.files[0])} 
        />

        <button 
          onClick={handleGenerate} 
          disabled={isProcessing}
          style={{ padding: '10px', backgroundColor: '#ff9800', border: 'none', color: '#fff', cursor: 'pointer' }}
        >
          {isProcessing ? 'Đang rèn vật phẩm... ⏳' : 'Tạo Dữ Liệu Vật Phẩm'}
        </button>
      </div>
    </div>
  );
}

export default GameItemGenerator;