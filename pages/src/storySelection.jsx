import React from 'react';
import { useNavigate } from 'react-router-dom';
import api from "./api";
import { useEffect, useState } from 'react';

const stories = [
  { title: "Luna and the Magical Paintbrush" },
  { title: "Tommy and the Mystery of the Missing Moon" },
  { title: "Bella and the Tiny Sprout" },
  { title: "Leo and the Sneaky Shoes" },
  { title: "Emma and the Enchanted Garden" },
  { title: "Jake and the Time-Traveling Clock" },
  { title: "Sophie and the Cloud Castle" },
  { title: "Max and the Dragon Egg" }
];

// Function to generate a random color
const getRandomColor = () => {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

const StorySelection = () => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/assessments/")
      .then((response) => {
        setAssessments(response.data);
      })
      .catch((error) => {
        setError(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
  }, []);

  const handleBackClick = () => {
    navigate(-1);
  };

  const handleCardClick = (assessment) => {
    navigate('/pronunciation-assessment', { state: { title: assessment.assessment_title, id: assessment.assessment_id } }); // Pass the title as state
  };
  

  return (
    <div className="bg-yellow-200 min-h-screen flex flex-col items-center justify-center p-4">
      {/* Back Button */}
      <div className="self-start mb-7 p-7 flex items-center">
        <button
          type="button"
          className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
          onClick={handleBackClick}
        >
          <svg className="w-4 h-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 10">
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5H1m0 0L5 1m-4 4L5 9" />
          </svg>
          <span className="sr-only">Go back</span>
        </button>
        <span className="ml-2 text-md font-bold text-gray-800">Back to Homepage</span>
      </div>

      <h1 className="text-4xl font-bold mb-4">🎉 Story Time Adventures! 📚</h1>
      <p className="text-lg font-bold mb-6">Hey there, little adventurers! 🌟 Get ready to dive into magical worlds! Choose a story that sparks your imagination, and let the fun begin!</p>

      {/* Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full mx-auto">
        {assessments.map((assessment) => (
          <div
            key={assessment.assessment_id}
            value={assessment.assessment_id}
            className="bg-white rounded-lg shadow-lg flex flex-col items-center p-5 cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => handleCardClick(assessment)}
          >
            <div
              className="rounded-full w-20 h-20 mb-4"
              style={{ backgroundColor: getRandomColor() }} // Set random background color
            ></div>
            <h5 className="mb-2 text-xl font-bold text-gray-900 text-center">{assessment.assessment_title}</h5>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StorySelection;
