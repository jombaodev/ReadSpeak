import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "./api";
import { useAuth } from "./AuthContext";

const shuffleArray = (array) => {
  let currentIndex = array.length,
    randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex],
      array[currentIndex],
    ];
  }
  return array;
};

const ExamPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = location.state || {};
  const { student } = useAuth();
  const [assessment, setAssessment] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [error, setErrorMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stageId, setStageId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [score, setScore] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        const response = await api.get(
          `/stages/assessment/comprehension/${id}`
        );
        console.log(response.data);
        console.log(response.data); // Logs full response
        console.log(response.data.assessment.questions); //
        response.data.questions = shuffleArray(
          response.data.assessment.questions
        );
        setAssessment(response.data.assessment);
        setStageId(response.data.stage_id);
      } catch (err) {
        setErrorMessage("An error occurred while fetching the data");
      } finally {
        setLoading(false);
      }
    };
    fetchAssessment();
  }, [id]);

  const handleAnswerChange = (questionId, choiceId) => {
    setSelectedAnswers((prev) => {
      const updatedAnswers = { ...prev };
      if (updatedAnswers[questionId] === choiceId) {
        delete updatedAnswers[questionId];
      } else {
        updatedAnswers[questionId] = choiceId;
      }
      return updatedAnswers;
    });
  };

  const handleClearSelection = (questionId) => {
    setSelectedAnswers((prev) => {
      const updatedAnswers = { ...prev };
      delete updatedAnswers[questionId];
      return updatedAnswers;
    });
  };

  const progress = assessment
    ? (Object.keys(selectedAnswers).length / assessment.questions.length) * 100
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    let totalScore = 0;
    setIsLoading(true);
    assessment.questions.forEach((question) => {
      const correctChoice = question.choices.find(
        (choice) => choice.is_correct
      );
      if (selectedAnswers[question.question_id] === correctChoice.choice_id) {
        totalScore += 1;
      }
    });
    totalScore = Math.round((totalScore / assessment.questions.length) * 100);
    setScore(totalScore);
    try {
      console.log(student.user_id);
      await api.post("/submissions/submit/comprehension/", {
        assessment_id: assessment.assessment_id,
        score: totalScore,
        answers_id: Object.values(selectedAnswers),
        student_id: student.user_id,
        stage_id: stageId,
      });
      // alert("Success! Assessment uploaded.");

      setShowModal(true);
      setIsLoading(false);
    } catch (error) {
      setErrorMessage("An unexpected error occurred.");
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    navigate("/Level"); // Navigate back to the previous page
  };

  return (
    <div className="relative flex flex-row h-screen overflow-hidden bg-gray-100">
      <button
        onClick={() => navigate("/Level")}
        className="absolute top-5 left-5 p-2 bg-blue-600 text-white rounded-full flex items-center justify-center w-10 h-10"
      >
        &#8592;
      </button>
      {assessment ? (
        <div className="flex w-full h-full p-10 gap-6">
          <div className="w-1/2 bg-white p-6 rounded-lg shadow-lg overflow-auto">
            <h1 className="text-xl font-semibold mb-4">Story</h1>
            <div
              className="text-gray-800 text-2xl leading-relaxed"
              dangerouslySetInnerHTML={{ __html: assessment.story }}
            />
          </div>
          <div className="w-1/2 bg-white p-6 rounded-lg shadow-lg overflow-auto">
            <div className="sticky top-0 bg-white p-4 shadow-md rounded-lg z-10">
              <h1 className="text-xl font-semibold">Questions</h1>
              <div className="w-full bg-gray-300 h-4 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 via-green-400 to-blue-600 rounded-full transition-all duration-500 animate-pulse"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
            <div className="mt-6">
              {assessment.questions.map((question) => (
                <div
                  key={question.question_id}
                  className="mb-4 p-4 border rounded relative"
                >
                  <p className="font-medium">{question.question_text}</p>
                  {question.choices.map((choice) => (
                    <div
                      key={choice.choice_id}
                      className="flex items-center mt-2"
                    >
                      <input
                        type="radio"
                        id={"choice-" + choice.choice_id}
                        name={"question-" + question.question_id}
                        value={choice.choice_id}
                        checked={
                          selectedAnswers[question.question_id] ===
                          choice.choice_id
                        }
                        onChange={() =>
                          handleAnswerChange(
                            question.question_id,
                            choice.choice_id
                          )
                        }
                        className="mr-2 cursor-pointer"
                      />
                      <label
                        htmlFor={"choice-" + choice.choice_id}
                        className="cursor-pointer"
                      >
                        {choice.choice_text}
                      </label>
                    </div>
                  ))}
                  <button
                    onClick={() => handleClearSelection(question.question_id)}
                    className="absolute top-0 right-0 text-blue-500 text-sm p-2"
                  >
                    Clear Selection
                  </button>
                </div>
              ))}
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="mt-4 w-full bg-blue-600 text-white p-3 rounded-lg"
              >
                {isLoading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-center w-full mt-10">No content available</p>
      )}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-md shadow-lg text-center max-w-lg w-full">
            <h3 className="text-2xl font-bold mb-4">Assessment Complete</h3>
            <p className="text-lg">
              {score >= 90
                ? "Excellent work! You're a reading star! 🌟"
                : score >= 75
                ? "Great job! Keep up the good reading! 📖"
                : score >= 50
                ? "You're improving! Keep practicing! 👍"
                : "Don't give up! Every step counts! 💪"}
            </p>
            <p className="text-xl">Score: {score}%</p>
            <button
              onClick={handleCloseModal}
              className="bg-blue-600 text-white px-4 py-2 rounded-md mt-6 w-full"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamPage;
