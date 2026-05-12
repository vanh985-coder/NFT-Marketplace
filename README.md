# 🛡️ 3D GameFi Marketplace & Custom Blockchain Indexer

Hệ sinh thái GameFi phi tập trung (dApp) cho phép đúc (Mint), hiển thị đồ họa 3D trực tiếp trên trình duyệt và giao dịch vật phẩm NFT (ERC-721). Điểm nhấn của dự án là kiến trúc Indexer tự xây dựng giúp đồng bộ hóa dữ liệu On-chain và Off-chain theo thời gian thực mà không phụ thuộc vào The Graph.

## 🏗️ Kiến trúc Hệ thống (System Architecture)

Dự án được phân tách thành 3 layer độc lập để dễ dàng mở rộng (Scalability):

1. **Smart Contracts (Solidity):** Xử lý logic lõi (Minting, Payment Vault, NFT Ownership, Marketplace Escrow).
2. **Backend / Indexer (Node.js + MongoDB):** Quét block, bắt sự kiện (Event Listening), bóc tách metadata từ mạng lưới IPFS và lưu trữ Off-chain để tối ưu hóa tốc độ truy vấn cho Frontend.
3. **Frontend (React + Three.js + Viem):** Giao tiếp với Web3 Wallet, kết xuất (render) mô hình 3D (.glb) và xử lý hiệu ứng Shader (Glow Effect) trên GPU.

## 🔥 Các vấn đề kỹ thuật đã giải quyết (Technical Highlights)

-**Block Batching & Rate Limit Bypass:** Tối ưu hóa Custom Indexer bằng cơ chế quét Block theo cụm, kết hợp thuật toán **Multi-gateway IPFS Fallback** (Pinata, dweb.link, cloudflare) để chống nghẽn mạng (Lỗi 504) và vượt qua giới hạn Rate Limit của các Public Nodes. -**Data Consistency:** Xử lý triệt để lỗi Race Condition và Duplicate Key (E11000) trong MongoDB bằng logic `Upsert`, đảm bảo tính toàn vẹn dữ liệu giữa trạng thái On-chain và Database. -**Secure Transaction Flow:** Thiết lập luồng giao dịch an toàn với cơ chế `setApprovalForAll` chuẩn ERC-721 và xử lý dứt điểm các lỗi Revert (Gas limit too high) do sai lệch State.

## 📂 Cấu trúc thư mục (Directory Structure)

```text
stem/
├── gamefi-backend/           # Chứa logic backend (Node.js) và Custom Indexer
│   ├── indexer.js            # Engine chính quét Block từ blockchain
│   ├── package.json
│   ├── models/               # Các mô hình dữ liệu (Mongoose/MongoDB schema)
│   │   ├── NFT.js
│   │   └── SyncState.js
│   └── src/
│       ├── config/
│       │   └── db.js         # Cấu hình kết nối cơ sở dữ liệu
│       └── services/
│           └── blockchainSync.js # Logic đồng bộ sự kiện blockchain
├── contracts/                # Chứa các Smart Contract trên blockchain (Solidity)
│   ├── Marketplace.sol       # Contract cho logic sàn thương mại (listing, buy)
│   └── PTIT_NFT.sol          # Contract cho logic đúc và quản lý NFT
├── abi-form-test/                 # Chứa mã nguồn giao diện người dùng (React/Vite)
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx           # Component bao ngoài của ứng dụng
│       ├── main.jsx          # Điểm bắt đầu (entry point) của React app
│       ├── components/       # Các Components tái sử dụng
│       │   └── AbiRenderer/  # Các module render UI tự động từ ABI và 3D Viewers
│       │       ├── index.jsx           # Entry point của bộ sinh form tự động
│       │       ├── FunctionForm.jsx    # Form tương tác xử lý từng Function trong Smart Contract
│       │       ├── DynamicInput.jsx    # Component đệ quy sinh Input dựa trên kiểu (type) của dữ liệu
│       │       ├── ArrayInput.jsx      # Xử lý nhập liệu cho các tham số kiểu mảng (Array)
│       │       ├── StructInput.jsx     # Xử lý nhập liệu cho các Cấu trúc phức tạp (Struct/Tuple)
│       │       ├── ItemViewer3D.jsx    # Xử lý render Model 3D (.glb) bằng WebGL (Three.js/Fiber)
│       │       ├── NFTViewer.jsx       # Component chuyên biệt hiển thị logic đồ hoạ của NFT
│       │       ├── GameItemGenerator.jsx # Hiển thị thuộc tính vật phẩm game (Attributes/Stats)
│       │       ├── NFTMintingForm.jsx  # Form giao diện tương tác đúc (Mint) vật phẩm mới
│       │       ├── Marketplace.jsx     # Xử lý giao diện Marketplace (Mua/Bán) đồ trong Game
│       │       └── PlayerInventory.jsx # Giao diện kho đồ (Túi đồ) hiển thị Item cá nhân
│       ├── constants/        # Các file ABI, config, địa chỉ contract
│       ├── hooks/            # Custom React hooks (VD: useContractSubmit)
│       └── utils/            # Các helper function phụ trợ (IPFS, ABI)
├── ignition/                 # Dùng cho các kịch bản deploy của Hardhat Ignition
│   └── modules/
├── scripts/                  # Kịch bản script độc lập (như deploy contract)
│   └── deploy.ts
├── test/                     # Các file Unit Test cho smart contracts
│   └── Counter.ts
├── cache/                    # Thư mục cache dữ liệu compile của Hardhat
├── hardhat.config.ts         # File cấu hình Hardhat (dùng compile, deploy contract)
├── package.json              # File quản lý thư viện Node.js ở cấp độ gốc của project
├── tsconfig.json             # Cấu hình của TypeScript
└── README.md                 # Tài liệu mô tả kiến trúc và cách thức hệ thống hoạt động

```

## 💻 Cài đặt & Vận hành (Local Setup)

**1. Khởi động Blockchain Local & Deploy Contract:**

```bash
npx hardhat node
npx hardhat run scripts/deploy.ts --network localhost

```

**2. Khởi động Custom Indexer & Database:**

```bash
cd gamefi-backend
yarn install
node indexer.js

```

**3. Khởi động Giao diện Web3:**

```bash
cd abi-form-test
yarn dev
```
## 📺 Demo Video
Bấm vào hình dưới đây để xem quy trình vận hành hệ thống:

[![Xem Demo trên YouTube](https://img.youtube.com/vi/yg_dOPa74_w/0.jpg)](https://www.youtube.com/watch?v=yg_dOPa74_w)

*Lưu ý: Video minh họa toàn bộ luồng từ Mint NFT 3D -> Đăng bán -> Mua hàng & Đồng bộ Indexer.*
