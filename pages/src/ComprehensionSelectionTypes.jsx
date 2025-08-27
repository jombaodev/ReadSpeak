// import React from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import api from "./api";
// import { useEffect, useState } from "react";

// // Function to generate a random color
// const getRandomColor = () => {
//   const letters = "0123456789ABCDEF";
//   let color = "#";
//   for (let i = 0; i < 6; i++) {
//     color += letters[Math.floor(Math.random() * 16)];
//   }
//   return color;
// };

// const ComprehensionSelectionTypes = () => {
//   const navigate = useNavigate();
//   const [assessments, setAssessments] = useState([]);
//   const [type, setType] = useState({});
//   const [error, setError] = useState(null);
//   const location = useLocation();
//   const typeId = location.state;

//   useEffect(() => {
//     api
//       .get(`/assessments/comprehension/type/${typeId}`)
//       .then((response) => {
//         setAssessments(response.data);
//       })
//       .catch((error) => {
//         setError(
//           error.response ? error.response.data.detail : "An error occurred"
//         );
//       });
//     api
//       .get(`/assessments/types/comprehension/${typeId}`)
//       .then((response) => {
//         setType(response.data);
//       })
//       .catch((error) => {
//         setError(
//           error.response ? error.response.data.detail : "An error occurred"
//         );
//       });
//   }, []);

//   const handleBackClick = () => {
//     navigate(-1);
//   };

//   const handleCardClick = (assessment) => {
//     navigate("/ExamPage", {
//       state: {
//         title: assessment.assessment_title,
//         id: assessment.comp_assessment_id,
//       },
//     }); // Pass the title as state
//   };

//   return (
//     <div className="bg-yellow-200 min-h-screen flex flex-col items-center justify-center p-4">
//       {/* Back Button */}
//       <div className="self-start mb-7 p-7 flex items-center">
//         <button
//           type="button"
//           className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
//           onClick={handleBackClick}
//         >
//           <svg
//             className="w-4 h-4"
//             aria-hidden="true"
//             xmlns="http://www.w3.org/2000/svg"
//             fill="none"
//             viewBox="0 0 14 10"
//           >
//             <path
//               stroke="currentColor"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth="2"
//               d="M13 5H1m0 0L5 1m-4 4L5 9"
//             />
//           </svg>
//           <span className="sr-only">Go back</span>
//         </button>
//         <span className="ml-2 text-md font-bold text-gray-800">
//           Back to Homepage
//         </span>
//       </div>

//       <h1 className="text-4xl font-bold mb-4">
//         🎉 Comprehension {type.type_name} 📚
//       </h1>
//       <p className="text-lg font-bold mb-6">
//         Hey there, little adventurers! 🌟 Get ready to dive into magical worlds!
//         Choose a story that sparks your imagination, and let the fun begin!
//       </p>

//       {/* Card Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full mx-auto">
//         {assessments.map((assessment) => (
//           <div
//             key={assessment.comp_assessment_id}
//             value={assessment.comp_assessment_id}
//             className="bg-white rounded-lg shadow-lg flex flex-col items-center p-5 cursor-pointer hover:shadow-xl transition-shadow"
//             onClick={() => handleCardClick(assessment)}
//           >
//             <div
//               className="rounded-full w-20 h-20 mb-4"
//               style={{ backgroundColor: getRandomColor() }} // Set random background color
//             ></div>
//             <h5 className="mb-2 text-xl font-bold text-gray-900 text-center">
//               {assessment.assessment_title}
//             </h5>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default ComprehensionSelectionTypes;
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "./api";
import { useEffect, useState } from "react";

// Function to generate a random color
const getRandomColor = () => {
  const colors = ["#FEE2E2", "#FEF9C3", "#D1FAE5", "#DBEAFE"];
  return colors[Math.floor(Math.random() * colors.length)];
};

const ComprehensionSelectionTypes = () => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [type, setType] = useState({});
  const [error, setError] = useState(null);
  const location = useLocation();
  const typeId = location.state;

  useEffect(() => {
    api
      .get(`/assessments/comprehension/type/${typeId}`)
      .then((response) => {
        setAssessments(response.data);
      })
      .catch((error) => {
        setError(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
    api
      .get(`/assessments/types/comprehension/${typeId}`)
      .then((response) => {
        setType(response.data);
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
    navigate("/ExamPage", {
      state: {
        title: assessment.assessment_title,
        id: assessment.comp_assessment_id,
      },
    });
  };

  return (
    <div className="bg-gradient-to-r from-[#F3F8FF] to-[#E8F0FF] min-h-screen flex flex-col items-center justify-center p-4">
      <div className="self-start mb-7 p-7 flex items-center">
        <button
          type="button"
          className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
          onClick={handleBackClick}
        >
          <svg
            className="w-4 h-4"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 14 10"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 5H1m0 0L5 1m-4 4L5 9"
            />
          </svg>
          <span className="sr-only">Go back</span>
        </button>
        <span className="ml-2 text-md font-bold text-gray-800">
          Back to Homepage
        </span>
      </div>

      <h1 className="text-4xl font-bold mb-4 text-gray-900">
        🎉 Hello Mate! {type.type_name} 📚
      </h1>
      <p className="text-lg font-bold mb-6 text-gray-700 text-center max-w-2xl">
        Hey there, little adventurers! 🌟 Get ready to dive into magical worlds!
        Choose a story that sparks your imagination, and let the fun begin!
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full mx-auto">
        {assessments.map((assessment) => (
          <div
            key={assessment.comp_assessment_id}
            value={assessment.comp_assessment_id}
            className="bg-white rounded-xl shadow-lg flex flex-col items-center p-6 cursor-pointer hover:shadow-2xl transition-shadow border border-gray-200"
            onClick={() => handleCardClick(assessment)}
          >
            <div
              className="w-16 h-16 flex items-center justify-center rounded-full mb-4"
              style={{ backgroundColor: getRandomColor() }}
            >
              <span className="text-2xl">📖</span>
            </div>
            <h5 className="mb-2 text-xl font-bold text-gray-900 text-center">
              {assessment.assessment_title}
            </h5>
            <p className="text-gray-600 text-center text-sm">
              Tap to begin this adventure!
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ComprehensionSelectionTypes;