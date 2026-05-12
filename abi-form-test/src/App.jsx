import React from 'react';
import AbiRenderer from './components/AbiRenderer';
import NFTMintingForm from './components/AbiRenderer/NFTMintingForm';
import NFTViewer from './components/AbiRenderer/NFTViewer'; // Nhớ import vào
import PlayerInventory from './components/AbiRenderer/PlayerInventory';
import Marketplace from './components/AbiRenderer/Marketplace'
function App() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🎓 Ứng dụng Web3 PTIT</h1>
      
      {/* Khối Ghi dữ liệu (Tốn Gas) */}
      <NFTMintingForm />

      {/* Khối Đọc dữ liệu (Miễn phí) */}
      <NFTViewer />

      <PlayerInventory />

      <Marketplace />
      <hr style={{ margin: '40px 0' }} />

      {/* <h2>Khu vực Form Động (AbiRenderer)</h2>
      <AbiRenderer /> */}
    </div>
  );
}

export default App;