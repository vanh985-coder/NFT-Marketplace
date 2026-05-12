import React, { useState } from 'react';
import DynamicInput from './DynamicInput';
import ArrayInput from './ArrayInput';
import StructInput from './StructInput'; // 1. Import thêm component mới

const FunctionForm = ({ funcMeta }) => {
  const [formData, setFormData] = useState({});
  const [ethValue, setEthValue] = useState('');

  const handleInputChange = (index, value) => {
    setFormData((prevData) => ({
      ...prevData,
      [index]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault(); 
    const args = funcMeta.inputs.map((_, index) => formData[index] || '');
        
    if (funcMeta.stateMutability === 'payable') {
       console.log(`💰 msg.value:`, ethValue);
    }
  };

  const isReadOnly = funcMeta.stateMutability === 'view' || funcMeta.stateMutability === 'pure';
  const badgeColor = isReadOnly ? '#4CAF50' : '#F44336';

  return (
    <form onSubmit={handleSubmit} style={{ border: '1px solid #ddd', padding: '20px', marginBottom: '20px', borderRadius: '8px', backgroundColor: '#fafafa' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <h3 style={{ margin: 0 }}>{funcMeta.type === 'constructor' ? 'Constructor' : funcMeta.name}</h3>
        <span style={{ fontSize: '12px', backgroundColor: badgeColor, color: 'white', padding: '2px 8px', borderRadius: '12px' }}>
          {funcMeta.stateMutability}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Ô nhập ETH cho hàm Payable */}
        {funcMeta.stateMutability === 'payable' && (
          <div style={{ marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px dashed #ccc' }}>
            <label style={{ display: 'block', color: '#d97706', fontSize: '14px' }}><strong>ETH Value</strong></label>
            <input type="text" value={ethValue} onChange={(e) => setEthValue(e.target.value)} style={{ width: '100%', padding: '8px', border: '1px solid #d97706', borderRadius: '4px' }} />
          </div>
        )}

        {/* 2. LOGIC PHÂN LUỒNG RENDER THEO KIỂU DỮ LIỆU */}
        {funcMeta.inputs && funcMeta.inputs.map((inputMeta, index) => {
          
          // TRƯỜNG HỢP 1: Mảng (address[], uint256[]...)
          if (inputMeta.type.includes('[]')) {
            return (
              <ArrayInput
                key={index}
                inputMeta={inputMeta}
                onChange={(valArray) => handleInputChange(index, valArray)}
              />
            );
          }
          // TRƯỜNG HỢP 2: Struct / Tuple
          if (inputMeta.type === 'tuple') {
            return (
              <StructInput
                key={index}
                inputMeta={inputMeta}
                onChange={(valTuple) => handleInputChange(index, valTuple)}
              />
            );
          }
          // TRƯỜNG HỢP 3: Kiểu dữ liệu cơ bản
          return (
            <DynamicInput
              key={index}
              inputMeta={inputMeta}
              value={formData[index]} 
              onChange={(val) => handleInputChange(index, val)} 
            />
          );
        })}
      </div>
      <button type="submit" style={{ marginTop: '16px', padding: '10px 20px', cursor: 'pointer', backgroundColor: badgeColor, color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}>
        {isReadOnly ? 'Read' : 'Write'}
      </button>
    </form>
  );
};

export default FunctionForm;