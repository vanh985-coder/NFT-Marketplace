import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-viem";
import "@nomicfoundation/hardhat-ignition";
import * as dotenv from "dotenv";

// Nạp biến môi trường từ file .env
dotenv.config();
const config: HardhatUserConfig = {
  solidity: "0.8.28",
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 1337,
    } as any,
    // Thêm mạng Sepolia vào đây
    sepolia: {
      type: "http",
      url: process.env.SEPOLIA_RPC_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    } as any,
  },
  paths: {
    artifacts: "./abi-form-test/src/constants/artifacts",
  },
};

export default config;
