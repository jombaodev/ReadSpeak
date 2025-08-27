import React from 'react';
import { useNavigate } from 'react-router-dom';

const TestSelection = () => {
  const navigate = useNavigate();
  
  const handleBackClick = () => {
    navigate(-1);
  };

  const handleCardClick = (title) => {
    navigate('/ExamPage', { state: { title } }); 
  };

  const testTitles = ["Test1", "Test2", "Test3", "Test4"];

  return (
    <div className="bg-purple-200 min-h-screen flex flex-col items-center justify-center p-4">
      {/* Back Button moved to the top-left */}
      <button
        type="button"
        className="absolute top-5 left-5 text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
        onClick={handleBackClick}
      >
        <svg className="w-4 h-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 10">
          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5H1m0 0L5 1m-4 4L5 9" />
        </svg>
        <span className="sr-only">Go back</span>
      </button>

      <h1 className="text-4xl font-bold mb-4">🚀 Quiz Quest Awaits! 🧠</h1>
<p className="text-lg font-bold mb-6">Hello, brave quiz taker! 🌟 Ready to put your knowledge to the test? Choose a challenge that excites you, and let's embark on this journey together!</p>


      {/* Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full mx-auto">
        {testTitles.map((title, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-lg flex flex-col items-center p-5 cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => handleCardClick(title)} // Navigate on click
          >
            <div className="bg-gray-300 rounded-full w-20 h-20 mb-4"></div>
            <h5 className="mb-2 text-xl font-bold text-gray-900 text-center">{title}</h5>
            <p className="text-gray-700">This is a description for {title}.</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TestSelection;
