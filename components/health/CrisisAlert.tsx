import React from 'react';

const CrisisAlert: React.FC = () => {
  const handleCallHelpline = () => {
    // This will attempt to open the phone app with a helpline number.
    // 988 is the National Suicide & Crisis Lifeline in the US & Canada.
    window.location.href = 'tel:988';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-800">Your Safety is Important</h2>
        <p className="text-gray-600 mt-2">
          It sounds like you are going through a difficult time. Please know that help is available.
        </p>
        <p className="text-gray-600 mt-2 font-semibold">
          If you are in immediate danger, please call 911.
        </p>
        <button
          onClick={handleCallHelpline}
          className="w-full mt-6 bg-red-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-700 transition-colors"
        >
          Call a Helpline Now
        </button>
      </div>
    </div>
  );
};

export default CrisisAlert;