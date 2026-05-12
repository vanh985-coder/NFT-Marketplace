// src/utils/ipfs.js
import axios from 'axios';
const PINATA_API_KEY = "5b7cdb89c440cdfa290f";
const PINATA_SECRET_KEY = "91dd219ee54a34fa74e15f1044bf89d181ffea1cc2369e4b998f5055e7f9c5bb";
export const uploadToIPFS = async (file, name, description) => {
    // 1. Upload ảnh lên trước
    const formData = new FormData();
    formData.append('file', file);

    const resFile = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", formData, {
        headers: {
            'pinata_api_key': PINATA_API_KEY,
            'pinata_secret_api_key': PINATA_SECRET_KEY,
        }
    });

    const imageUrl = `ipfs://${resFile.data.IpfsHash}`;

    // 2. Tạo Metadata JSON chứa link ảnh vừa upload
    const metadata = {
        name: name,
        description: description,
        image: imageUrl,
    };

    const resMetadata = await axios.post("https://api.pinata.cloud/pinning/pinJSONToIPFS", metadata, {
        headers: {
            'pinata_api_key': PINATA_API_KEY,
            'pinata_secret_api_key': PINATA_SECRET_KEY,
        }
    });

    return `ipfs://${resMetadata.data.IpfsHash}`; // Đây là link cuối cùng để ném vào Smart Contract
};