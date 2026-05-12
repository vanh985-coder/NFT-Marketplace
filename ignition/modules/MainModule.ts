import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("MainModule", (m) => {
  // 1. Deploy PTIT_NFT đầu tiên (không có tham số khởi tạo)
  const nft = m.contract("PTIT_NFT", []);

  // 2. Deploy Marketplace và truyền địa chỉ của PTIT_NFT vừa deploy vào
  // Ignition rất thông minh, bạn chỉ cần ném biến `nft` vào là nó tự lấy địa chỉ.
  const marketplace = m.contract("Marketplace", [nft]);

  // Trả về các contract để theo dõi
  return { nft, marketplace };
});