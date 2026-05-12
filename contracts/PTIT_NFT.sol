// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract PTIT_NFT is ERC721URIStorage, Ownable, ReentrancyGuard {
    uint256 private _nextTokenId;
    
    // 0.001 ether = 1,000,000,000,000,000 wei
    uint256 public mintFee = 0.001 ether; 
    
    // Lưu trữ tiền thừa của người dùng hoặc doanh thu của Owner
    mapping(address => uint256) public balances;

    event Withdrawn(address indexed user, uint256 amount);
    
    // Custom errors để tiết kiệm gas hơn so với require string
    error InsufficientBalance();
    error TransferFailed();

    constructor() ERC721("PTIT Student Collection", "PSC") Ownable(msg.sender) {}

    // Hàm Mint: Nhận tiền, tính tiền thừa, lưu vào balances
    function mintNFT(address to, string memory tokenURI) public payable nonReentrant returns (uint256) {
        require(msg.value >= mintFee, "Thieu tien dinh scam a!");
        
        // Tính tiền thừa
        uint256 extraMoney = msg.value - mintFee;
        if (extraMoney > 0) {
            balances[msg.sender] += extraMoney; // Trả lại tiền thừa vào két sắt riêng trên web
        }

        // Chuyển phí mint vào tài khoản của chủ dự án (Owner)
        balances[owner()] += mintFee;

        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        
        return tokenId;
    }

    // Hàm rút tiền: Người dùng rút tiền thừa HOẶC Owner rút doanh thu
    function withdraw() external nonReentrant {
        uint256 amount = balances[msg.sender];
        
        if (amount == 0) revert InsufficientBalance();

        // Hiệu ứng: Xóa số dư trước khi gửi tiền (Chống Reentrancy)
        balances[msg.sender] = 0;

        // Tương tác: Gửi tiền
        (bool success, ) = msg.sender.call{value: amount}("");
        if (!success) revert TransferFailed();

        emit Withdrawn(msg.sender, amount);
    }
    
    // Hàm cho phép Owner điều chỉnh phí mint nếu sau này ETH tăng giá
    function setMintFee(uint256 _newFee) external onlyOwner {
        mintFee = _newFee;
    }
}