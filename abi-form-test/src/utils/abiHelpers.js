/**
 * Hàm lọc ra những object có thể render thành form (function và constructor)
 * @param {Array} abi - Mảng JSON ABI nguyên bản
 * @returns {Array} - Mảng chỉ chứa function và constructor
 */
export const getRenderableItems = (abi) => {
  if (!abi || !Array.isArray(abi)) return [];
  
  return abi.filter(
    (item) => item.type === 'function' || item.type === 'constructor'
  );
};

/**
 * Hàm kiểm tra xem một function là Read (chỉ đọc) hay Write (ghi dữ liệu/tốn gas)
 * @param {Object} funcMeta - Object của một function trong ABI
 * @returns {boolean} - true nếu là hàm đọc (view/pure), false nếu là hàm ghi
 */
export const isReadOnlyFunction = (funcMeta) => {
  return funcMeta.stateMutability === 'view' || funcMeta.stateMutability === 'pure';
};