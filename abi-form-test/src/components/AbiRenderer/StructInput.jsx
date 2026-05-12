import React, { useState } from 'react';
import DynamicInput from './DynamicInput';
import ArrayInput from './ArrayInput'; // Import thêm ArrayInput

const StructInput = ({ inputMeta, onChange }) => {
  const [structData, setStructData] = useState({});
  const { name, type, components } = inputMeta;

  const handleChange = (index, value) => {
    const newData = { ...structData, [index]: value };
    setStructData(newData);
    
    // Chuyển đổi object thành mảng theo đúng thứ tự để gửi lên cha
    const tupleArray = components.map((_, i) => newData[i] || (components[i].type.includes('[]') ? [] : ''));
    onChange(tupleArray);
  };

  return (
    <div style={{ marginBottom: '12px', padding: '12px', border: '1px solid #00acc1', borderRadius: '6px', backgroundColor: '#e0f7fa' }}>
      <label style={{ display: 'block', marginBottom: '12px', fontSize: '14px', color: '#006064' }}>
        <strong>{name || 'Unnamed Struct'}</strong> <span style={{ fontSize: '12px' }}>({type})</span>
      </label>
      
      <div style={{ paddingLeft: '16px', borderLeft: '2px solid #00acc1' }}>
        {components && components.map((compMeta, index) => {
          // NẾU THÀNH PHẦN BÊN TRONG STRUCT LÀ MẢNG
          if (compMeta.type.includes('[]')) {
            return (
              <ArrayInput
                key={index}
                inputMeta={compMeta}
                onChange={(valArray) => handleChange(index, valArray)}
              />
            );
          }

          // CÒN LẠI LÀ KIỂU CƠ BẢN
          return (
            <DynamicInput
              key={index}
              inputMeta={compMeta}
              value={structData[index]}
              onChange={(val) => handleChange(index, val)}
            />
          );
        })}
      </div>
    </div>
  );
};

export default StructInput;