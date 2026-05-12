import fs from "fs";
import { createWalletClient, createPublicClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
  console.log("🚀 Đang chuẩn bị deploy Marketplace lên mạng SEPOLIA...");

  const rpcUrl = process.env.SEPOLIA_RPC_URL;
  const pk = process.env.PRIVATE_KEY?.startsWith('0x') 
    ? process.env.PRIVATE_KEY 
    : `0x${process.env.PRIVATE_KEY}`;

  const account = privateKeyToAccount(pk as `0x${string}`);

  const publicClient = createPublicClient({ chain: sepolia, transport: http(rpcUrl) });
  const walletClient = createWalletClient({ account, chain: sepolia, transport: http(rpcUrl) });

  // 1. ĐỌC ĐỊA CHỈ PTIT_NFT ĐÃ DEPLOY TRƯỚC ĐÓ
  const nftAddressPath = "./abi-form-test/src/constants/contractAddress.json";
  const { address: nftContractAddress } = JSON.parse(fs.readFileSync(nftAddressPath, "utf-8"));
  console.log(`🔗 Sẽ liên kết Marketplace với NFT tại: ${nftContractAddress}`);

  // 2. ĐỌC ABI VÀ BYTECODE CỦA MARKETPLACE
  // BẠN NHỚ CHẠY `npx hardhat compile` TRƯỚC ĐỂ SINH RA FILE NÀY NHÉ
  const artifactPath = "./abi-form-test/src/constants/artifacts/contracts/Marketplace.sol/Marketplace.json";
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));

  console.log("⏳ Đang gửi transaction...");
  const hash = await walletClient.deployContract({
    abi: artifact.abi,
    bytecode: artifact.bytecode as `0x${string}`,
    // CHÈN ĐỊA CHỈ NFT VÀO CONSTRUCTOR
    args: [nftContractAddress], 
  });

  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  console.log(`✅ Thành công! Marketplace đã lên Sepolia tại: ${receipt.contractAddress}`);

  // 3. GHI ĐỊA CHỈ MARKETPLACE RA FILE RIÊNG ĐỂ FRONTEND SỬ DỤNG
  const configContent = JSON.stringify({ address: receipt.contractAddress }, null, 2);
  fs.writeFileSync("./abi-form-test/src/constants/marketplaceAddress.json", configContent);
}

main().catch(console.error);