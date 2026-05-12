import React, { useState } from 'react';
import { createWalletClient, custom, parseEther } from 'viem';
import { sepolia } from 'viem/chains';
import contractAddress from '../../constants/contractAddress.json';
import PTIT_NFT_Artifact from '../../constants/artifacts/contracts/PTIT_NFT.sol/PTIT_NFT.json';

// NHỚ ĐIỀN KEY PINATA CỦA BẠN VÀO ĐÂY
const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY;
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY;

function NFTMintingForm() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [power, setPower] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [file3D, setFile3D] = useState(null); // State mới cho file 3D
  const [mintStatus, setMintStatus] = useState('');

  // Hàm phụ trợ: Upload file lên Pinata
  const uploadFileToPinata = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        pinata_api_key: PINATA_API_KEY,
        pinata_secret_api_key: PINATA_SECRET_KEY,
      },
      body: formData,
    });
    return await res.json();
  };

  // Hàm phụ trợ: Upload JSON lên Pinata
  const uploadJsonToPinata = async (jsonData) => {
    const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        pinata_api_key: PINATA_API_KEY,
        pinata_secret_api_key: PINATA_SECRET_KEY,
      },
      body: JSON.stringify(jsonData),
    });
    return await res.json();
  };

  const handleMint = async (e) => {
    e.preventDefault();
    if (!name || !imageFile || !power) {
      alert("Vui lòng nhập đủ Tên, Ảnh 2D và Lực chiến!");
      return;
    }

    try {
      setMintStatus("⏳ Đang tải ảnh 2D lên IPFS...");
      const imageRes = await uploadFileToPinata(imageFile);
      const imageUrl = `ipfs://${imageRes.IpfsHash}`;

      let animationUrl = "";
      if (file3D) {
        setMintStatus("⏳ Đang tải file 3D lên IPFS...");
        const file3DRes = await uploadFileToPinata(file3D);
        animationUrl = `ipfs://${file3DRes.IpfsHash}`;
      }

      setMintStatus("⏳ Đang tạo Metadata...");
      const metadata = {
        name: name,
        description: description,
        image: imageUrl, // Bắt buộc
        attributes: [
          { trait_type: "Lực chiến", value: power }
        ]
      };

      // Chỉ thêm animation_url nếu người dùng có upload file 3D
      if (animationUrl !== "") {
        metadata.animation_url = animationUrl;
      }

      const metadataRes = await uploadJsonToPinata(metadata);
      const tokenUri = `ipfs://${metadataRes.IpfsHash}`;

      setMintStatus("📝 Đang gọi Smart Contract (Xác nhận trên ví)...");
      
      const walletClient = createWalletClient({ chain: sepolia, transport: custom(window.ethereum) });
      const [account] = await walletClient.requestAddresses();
      const currentAccount = account[0];
      const hash = await walletClient.writeContract({
        address: contractAddress.address,
        abi: PTIT_NFT_Artifact.abi,
        functionName: 'mintNFT',
        args: [account,tokenUri],
        value: parseEther("0.01"),
        account: account
      });

      setMintStatus(`✅ Thành công! Mã giao dịch: ${hash}`);
      
    } catch (error) {
      console.error(error);
      setMintStatus(`❌ Lỗi: ${error.message}`);
    }
  };

  return (
    <div style={{ border: '2px solid #4CAF50', padding: '20px', borderRadius: '8px', maxWidth: '500px' }}>
      <h2>⚒️ Lò Rèn Vật Phẩm (Hỗ trợ 3D)</h2>
      <form onSubmit={handleMint}>
        <div style={{ marginBottom: '10px' }}>
          <label>Tên vật phẩm:</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '100%', padding: '5px' }} />
        </div>
        
        <div style={{ marginBottom: '10px' }}>
          <label>Mô tả:</label>
          <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '100%', padding: '5px' }} />
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label>Lực chiến (SMC):</label>
          <input type="number" value={power} onChange={(e) => setPower(e.target.value)} style={{ width: '100%', padding: '5px' }} />
        </div>

        <div style={{ marginBottom: '10px', backgroundColor: '#f1f8e9', padding: '10px', borderRadius: '5px' }}>
          <label style={{ fontWeight: 'bold' }}>🖼️ Tải lên Ảnh 2D (Bắt buộc - Dùng làm Thumbnail):</label>
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} style={{ display: 'block', marginTop: '5px' }} />
        </div>

        <div style={{ marginBottom: '20px', backgroundColor: '#e3f2fd', padding: '10px', borderRadius: '5px' }}>
          <label style={{ fontWeight: 'bold' }}>🧊 Tải lên File 3D (.glb, .gltf) (Tùy chọn):</label>
          <input type="file" accept=".glb,.gltf" onChange={(e) => setFile3D(e.target.files[0])} style={{ display: 'block', marginTop: '5px' }} />
        </div>

        <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
          Tiến Hành Rèn
        </button>
      </form>

      {mintStatus && <p style={{ marginTop: '15px', fontWeight: 'bold', color: '#1976d2' }}>{mintStatus}</p>}
    </div>
  );
}

export default NFTMintingForm;