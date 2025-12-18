import React from 'react';

const LoaderUltra: React.FC = () => {
  return (
    <div className="flex items-center justify-center w-full h-full">
      <div
        className="animate-spin rounded-full border-4 border-t-transparent"
        style={{
          width: '3rem',
          height: '3rem',
          borderColor: '#e52b34',
        }}
      />
    </div>
  );
};

export default LoaderUltra;
