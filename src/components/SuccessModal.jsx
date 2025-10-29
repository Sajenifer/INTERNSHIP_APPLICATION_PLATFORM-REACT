import React from 'react';

const SuccessModal = ({ isOpen, onClose, message = 'Profile completed successfully!' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl max-w-md w-full p-6 text-center shadow-2xl border border-white/20">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Success!</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        
        <button
          onClick={onClose}
          className="btn-primary w-full"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default SuccessModal;
