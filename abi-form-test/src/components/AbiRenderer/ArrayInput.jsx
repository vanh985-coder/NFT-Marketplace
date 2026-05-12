import React, { useState } from 'react';

const ArrayInput = ({ inputMeta, onChange }) => {
  const [items, setItems] = useState(['']);
  const { name, type } = inputMeta;

  const handleAddItem = (e) => {
    e.preventDefault(); 
    // 1. Tạo mảng mới bằng cách copy mảng cũ và nhét thêm ''
    const newItems = [...items, ""];
    // 2. Cập nhật state nội bộ
    setItems(newItems);
    // 3. Gửi mảng mới tinh lên cho cha
    onChange(newItems);
  };

  const handleRemoveItem = (index, e) => {
    e.preventDefault();
    // 1. Dùng filter để tạo mảng mới không chứa phần tử bị xóa
    const newItems = items.filter((_, _index) => _index !== index);
    
    setItems(newItems);
    onChange(newItems);
  };

  const handleChangeItem = (index, value) => {
    // 1. Dùng map để tạo mảng mới và đè giá trị mới vào đúng vị trí index
    const newItems = items.map((item, curIndex) => {
        if (curIndex === index){ 
            return value;
        }
        return item;
    }); // Sửa lỗi thiếu dấu ngoặc ở đây

    setItems(newItems);
    onChange(newItems);
  };

  return (
    <div style={{ marginBottom: '12px', padding: '12px', border: '1px dashed #bbb', borderRadius: '6px', backgroundColor: '#fff' }}>
      <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>
        <strong>{name || 'Unnamed'}</strong> <span style={{ color: 'gray', fontSize: '12px' }}>({type})</span>
      </label>

      {items.map((itemValue, index) => (
        <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
          <input
            type="text"
            value={itemValue}
            placeholder={`Nhập ${type.replace('[]', '')} thứ ${index + 1}...`}
            onChange={(e) => handleChangeItem(index, e.target.value)} 
            style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          <button
            onClick={(e) => handleRemoveItem(index, e)} 
            style={{ padding: '0 12px', backgroundColor: '#ff4d4f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
            title="Xóa phần tử này"
          >
            X
          </button>
        </div>
      ))}

      <button
        onClick={handleAddItem}
        style={{ marginTop: '4px', padding: '6px 12px', backgroundColor: '#1890ff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
      >
        + Thêm phần tử
      </button>
    </div>
  );
};

export default ArrayInput;