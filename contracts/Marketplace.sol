// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract Marketplace is ReentrancyGuard {
    IERC721 public nftContract;

    struct Listing {
        address seller;
        uint256 price;
        bool isActive; // Trạng thái: true = đang bán, false = đã bán/đã gỡ
    }

    mapping(uint256 => Listing) public listings;

    // Events để con Bot Backend (Indexer) bắt tín hiệu và lưu vào MongoDB
    event ItemListed(address indexed seller, uint256 indexed tokenId, uint256 price);
    event ItemSold(address indexed buyer, uint256 indexed tokenId, uint256 price);
    event ItemCanceled(address indexed seller, uint256 indexed tokenId);

    // Custom errors tiết kiệm gas
    error NotOwner();
    error NotApproved();
    error PriceMustBeAboveZero();
    error ItemNotForSale();
    error PriceMismatch();

    constructor(address _nftContractAddress) {
        nftContract = IERC721(_nftContractAddress);
    }

    // --- HÀM 1: ĐƯA HÀNG LÊN KỆ ---
    function listItem(uint256 tokenId, uint256 price) external {
        // Kiểm tra quyền: Chỉ chủ sở hữu mới được bán
        if (nftContract.ownerOf(tokenId) != msg.sender) revert NotOwner();
        if (price == 0) revert PriceMustBeAboveZero();
        
        // BẢO MẬT CỐT LÕI: Marketplace phải được cấp quyền (Approve) chuyển NFT này
        if (nftContract.getApproved(tokenId) != address(this)) revert NotApproved();

        // Ghi dữ liệu vào kệ hàng
        listings[tokenId] = Listing(msg.sender, price, true);
        
        emit ItemListed(msg.sender, tokenId, price);
    }

    // --- HÀM 2: MUA HÀNG ---
    function buyItem(uint256 tokenId) external payable nonReentrant {
        Listing memory listedItem = listings[tokenId];
        
        // 1. CHECKS (Kiểm tra điều kiện)
        if (!listedItem.isActive) revert ItemNotForSale();
        // Ép người mua gửi ĐÚNG số tiền, không gửi thừa, không gửi thiếu để tránh lằng nhằng
        if (msg.value != listedItem.price) revert PriceMismatch(); 

        // 2. EFFECTS (Cập nhật trạng thái trước để chống Reentrancy)
        listings[tokenId].isActive = false;

        // 3. INTERACTIONS (Tương tác với bên ngoài)
        // A. Chuyển ETH cho người bán
        (bool success, ) = listedItem.seller.call{value: listedItem.price}("");
        require(success, "Loi chuyen tien cho nguoi ban");

        // B. Sang tên NFT từ người bán sang người mua
        nftContract.transferFrom(listedItem.seller, msg.sender, tokenId);

        emit ItemSold(msg.sender, tokenId, listedItem.price);
    }

    // --- HÀM 3: HỦY BÁN (Gỡ hàng khỏi kệ) ---
    function cancelListing(uint256 tokenId) external {
        Listing memory listedItem = listings[tokenId];
        if (listedItem.seller != msg.sender) revert NotOwner();
        if (!listedItem.isActive) revert ItemNotForSale();

        listings[tokenId].isActive = false;
        emit ItemCanceled(msg.sender, tokenId);
    }
}