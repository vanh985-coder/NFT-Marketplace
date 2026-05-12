import React from "react";
import FunctionForm from "./FunctionForm";
import { getRenderableItems } from "../../utils/abiHelpers";
import PTIT_NFT_Artifact from "../../constants/artifacts/contracts/PTIT_NFT.sol/PTIT_NFT.json";
const AbiRenderer = () => {
  // Dùng hàm tiện ích đã viết ở file abiHelpers.js để lọc function và constructor
  const realAbi = PTIT_NFT_Artifact.abi;
  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "0 auto",
        padding: "20px",
        fontFamily: "sans-serif",
      }}
    >
      <h2>Tương tác Smart Contract</h2>
      <hr style={{ marginBottom: "20px" }} />

      {/* Lặp qua mảng ABI đã lọc và tạo ra các FunctionForm */}
      {realAbi.map((item, index) => (
        <FunctionForm key={index} funcMeta={item} />
      ))}
    </div>
  );
};

export default AbiRenderer;
