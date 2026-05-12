import React, { useState } from 'react';

const DynamicInput = ({ inputMeta, value, onChange }) => {
  const { name, type } = inputMeta;
  
  // 1. Khai báo State nội bộ để lưu câu thông báo lỗi
  // error: biến chứa giá trị hiện tại (mặc định là chuỗi rỗng '')
  // setError: hàm dùng để cập nhật giá trị cho biến error
  const [error, setError] = useState('');

  // 2. Hàm xử lý logic mỗi khi người dùng gõ phím
  const handleChange = (e) => {
    const val = e.target.value;
    
    // Vẫn gọi hàm onChange của Component cha để lưu dữ liệu
    onChange(val);

    // Xóa lỗi nếu ô input trống (người dùng xóa hết chữ)
    if (val === '') {
      setError('');
      return;
    }

    // Logic kiểm tra dữ liệu (Validation)
    if (type.includes('int')) {
      // Regex /^\d+$/: Chỉ cho phép các số từ 0-9
      if (!/^\d+$/.test(val)) {
        setError('Vui lòng chỉ nhập số');
      } else {
        setError('');
      }
    } else if (type === 'address') {
      // Regex: Bắt đầu bằng 0x, theo sau là đúng 40 ký tự hex (tổng 42)
      if (!/^0x[a-fA-F0-9]{40}$/.test(val)) {
        setError('Địa chỉ ví không hợp lệ (phải bắt đầu bằng 0x và dài 42 ký tự)');
      } else {
        setError('');
      }
    }
  };

  // Xử lý kiểu Boolean (không cần validate)
  if (type === 'bool') {
    return (
      <div style={{ marginBottom: '12px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) => onChange(e.target.checked)}
          />
          <strong>{name || 'Unnamed'}</strong> <span style={{ color: 'gray', fontSize: '12px' }}>({type})</span>
        </label>
      </div>
    );
  }

  // Xử lý các kiểu còn lại (có validate)
  return (
    <div style={{ marginBottom: '12px' }}>
      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px' }}>
        <strong>{name || 'Unnamed'}</strong> <span style={{ color: 'gray', fontSize: '12px' }}>({type})</span>
      </label>
      <input
        type="text"
        value={value || ''}
        placeholder={`Nhập ${type}...`}
        onChange={handleChange} // Gắn hàm mới tạo vào sự kiện gõ phím
        style={{ 
          width: '100%', 
          padding: '8px', 
          border: error ? '1px solid red' : '1px solid #ccc', // Đổi màu viền nếu có lỗi
          borderRadius: '4px',
          boxSizing: 'border-box'
        }}
      />
      {/* 3. Render có điều kiện: Nếu biến error có nội dung thì mới in ra thẻ span màu đỏ */}
      {error && (
        <span style={{ color: 'red', fontSize: '12px', marginTop: '4px', display: 'block' }}>
          {error}
        </span>
      )}
    </div>
  );
};

export default DynamicInput;