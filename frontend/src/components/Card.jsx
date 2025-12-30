import React from 'react';

const Card = ({ children, className = '', hover = true }) => {
  return (
    <div className={`
      bg-white/10 backdrop-blur-md rounded-xl border border-white/20 shadow-xl
      ${hover ? 'hover:bg-white/15 transition-all duration-300 hover:scale-105 hover:shadow-2xl group' : ''}
      ${className}
    `}>
      {children}
    </div>
  );
};

export default Card;