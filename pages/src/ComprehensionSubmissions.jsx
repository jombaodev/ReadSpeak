import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "./api";
import { ArrowLeft } from "lucide-react";

const ComprehensionSubmissions = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { sub_id } = location.state;

  const [assessment, setAssessment] = useState(null);
  const [error, setErrorMessage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        const response = await api.get(`/submissions/comprehension/${sub_id}/`);
        setAssessment(response.data);
      } catch (err) {
        setErrorMessage("An error occurred while fetching the data");
      } finally {
        setLoading(false);
      }
    };
    fetchAssessment();
  }, [sub_id]);

  // Function to generate encouraging words based on the score
  const getEncouragingMessage = (score) => {
    if (score >= 90) return "Excellent work! You're a reading star! 🌟";
    if (score >= 75) return "Great job! Keep up the good reading! 📖";
    if (score >= 50) return "You're improving! Keep practicing! 👍";
    return "Don't give up! Every step counts! 💪";
  };

  return (
    <div className="relative flex flex-col items-center h-screen overflow-auto bg-gray-100 p-10">
      <button
        onClick={() => navigate(-1)}
        className="absolute top-5 left-5 p-2 bg-blue-600 text-white rounded-full flex items-center justify-center w-10 h-10"
      >
        <ArrowLeft size={20} />
      </button>

      {assessment ? (
        <div className="w-full max-w-3xl bg-white p-6 rounded-lg shadow-lg overflow-auto">
          <h1 className="text-xl font-semibold text-center mb-6">Assessment Review</h1>

          {assessment.questions.map((question, index) => {
            // Find the student's selected answer
            const studentAnswer = question.choices.find((choice) =>
              assessment.answers.includes(choice.choice_id)
            );
            // Find the correct answer
            const correctAnswer = question.choices.find((choice) => choice.is_correct);

            // Determine text color for the student's answer
            const answerColor = studentAnswer?.choice_id === correctAnswer.choice_id ? "text-green-600" : "text-red-600";

            return (
              <div key={question.question_id} className="mb-6 p-4 border rounded-lg bg-gray-50">
                <p className="font-medium"><strong>Question {index + 1}:</strong> {question.question_text}</p>
                <p className={`mt-2 font-semibold ${answerColor}`}>
                  <strong>Your Answer:</strong> {studentAnswer ? studentAnswer.choice_text : "No answer"}
                </p>
                <p className="mt-1 font-semibold text-gray-700">
                  <strong>Correct Answer:</strong> {correctAnswer.choice_text}
                </p>
              </div>
            );
          })}

          <div className="mt-6 p-6 bg-blue-100 border-l-4 border-blue-500 text-blue-800 text-center text-xl font-bold rounded-lg">
            {getEncouragingMessage(assessment.score)}
          </div>
        </div>
      ) : (
        <p className="text-center w-full mt-10">No content available</p>
      )}
    </div>
  );
};

export default ComprehensionSubmissions;
