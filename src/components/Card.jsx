import React from 'react';

const Card = ({ children, className = '', onClick }) => {
  return (
    <div 
      className={`card ${className} ${onClick ? 'cursor-pointer hover:shadow-xl transition-shadow duration-200' : ''}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;
