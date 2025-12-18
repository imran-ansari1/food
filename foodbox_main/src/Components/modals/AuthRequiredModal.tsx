import React from 'react'; 

interface AuthRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToLogin: () => void; 
}

const AuthRequiredModal: React.FC<AuthRequiredModalProps> = ({ isOpen, onClose, onNavigateToLogin }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-40 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-3xl p-8 max-w-sm w-full mx-auto transform transition-all duration-300 ease-out scale-95 opacity-0 animate-scale-in border border-gray-200">
        <div className="flex justify-between items-center pb-4 mb-6 border-b border-gray-200">
          <h3 className="text-3xl font-extrabold text-gray-800">Authentication Required</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors duration-200 p-1 rounded-full hover:bg-gray-100"
            aria-label="Close modal"
          >
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        <div className="text-center mb-6">
          <i className="fas fa-exclamation-circle text-red-500 text-5xl mb-4"></i>
          <p className="text-gray-700 text-lg font-medium">
            You need to be logged in to access this feature.
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Please log in or create an account to continue.
          </p>
        </div>

        <button
          onClick={onNavigateToLogin}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 shadow-lg flex items-center justify-center text-lg"
        >
          <i className="fas fa-sign-in-alt mr-3 text-xl"></i> Go to Login Page
        </button>
      </div>
      {/* CSS Keyframe for the animation. This style block is placed here for self-containment */}
      <style>{`
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-scale-in {
          animation: scaleIn 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default AuthRequiredModal;