import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "./api";
import { ArrowLeft, Star, StarHalf, EyeIcon } from "lucide-react";
import moment from "moment"; // Import moment for date formatting
import MaleAdventurerAnimatedCharacter from "./MaleAdventurerAnimatedCharacter";
import FemaleAdventurerAnimatedCharacter from "./FemaleAdventurerAnimatedCharacter";
import RandomAvatar from "./RandomAvatar";
import { useStudentAssessmentHistory } from "./useStudentAssessmentHistory";
import { useAuth } from "./AuthContext";

const StudentAssessmentHistory = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const targetStudent = location.state;
  const [practiceWords, setPracticeWords] = useState([]);
  const { student } = useAuth();

  const {
    stageAttempts,
    selectedAttempt,
    showModal,
    totalStars,
    isProfileVisible,
    profileRef,
    handleViewResultClick,
    handleCloseModal,
    getStarRating,
  } = useStudentAssessmentHistory(targetStudent);

  const handleBackClick = () => {
    navigate(-1);
  };

  // Fetch all practice words for the student
  const fetchAllWords = async () => {
    try {
      const response = await api.get(
        `/assessments/words/all/${targetStudent.student.student_id}`
      );
      setPracticeWords(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Error fetching words:", err);
    }
  };

  useEffect(() => {
    if (student && student.user_id) {
      fetchAllWords();
    }
  }, [student]);

  return (
    <div className="bg-[#0855C1] min-h-screen flex flex-col items-center p-4 relative">
      {/* Sticky Navbar */}
      <div className="sticky top-0 w-full flex items-center px-4 py-2 z-50 transition-all h-12 bg-opacity-90 backdrop-blur-md">
        {/* Back Button */}
        <div className="flex items-center mr-4">
          <button
            type="button"
            className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm p-2 text-center inline-flex items-center transition-all duration-300"
            onClick={handleBackClick}
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="sr-only">Go back</span>
          </button>
        </div>

        {/* Student's Name - Animated Appearance */}
        <div
          className={`flex-grow flex items-center transition-all duration-500 ${
            !isProfileVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          <span className="text-sm md:text-base font-bold text-white">
            {targetStudent.student.student_name}'s History
          </span>
        </div>

        {/* Total Stars + Achievements Button (Right-aligned) */}
        <div className="flex items-center space-x-4 animate-fade-in">
          {/* Achievements Button */}
          <button
            className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-all duration-300"
            onClick={() => navigate("/Achievement", { state: { totalStars } })}
          >
            🎖️ Collections
          </button>

          {/* Total Stars */}
          <div className="flex items-center text-yellow-500">
            <Star className="w-5 h-5 mr-1 fill-current" />
            <span className="text-sm md:text-base font-bold text-white">
              {totalStars}
            </span>
          </div>
        </div>
      </div>

      {/* Student Profile - Avatar beside Name & Stage */}
      <div
        className="flex items-center justify-center mb-6 mt-6"
        ref={profileRef}
      >
        <RandomAvatar />
        <div className="ml-4 text-center">
          <h2 className="text-2xl font-bold text-white">
            {targetStudent.student.student_name}
          </h2>
          <h2 className="text-2xl font-bold text-white">
            Current Stage: {targetStudent.student.current_stage + 1}
          </h2>
        </div>
      </div>

      {/* Practice Words Section - same width as table */}
      <div className="w-full max-w-5xl bg-white rounded-lg shadow-lg p-6 mb-6">
        <h3 className="text-2xl font-bold text-center mb-4">
          Words to Practice
        </h3>
        {practiceWords && practiceWords.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {practiceWords.slice(0, 5).map((word, index) => (
              <div
                key={index}
                className="bg-blue-50 p-3 rounded-lg text-center transition duration-200 hover:bg-blue-100"
              >
                <p className="font-medium text-lg text-blue-600">
                  {Array.isArray(word.words) ? word.words.join("") : word.words}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500">
            No practice words available
          </p>
        )}
        {/* Button at bottom right */}
        <div className="flex justify-end mt-4">
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded-md shadow hover:bg-blue-700 transition-all duration-300"
            onClick={() =>
              navigate("/PracticeWordsList", {
                state: { targetStudent: targetStudent.student.student_id },
              })
            }
          >
            See all practice words
          </button>
        </div>
      </div>

      {/* Stage Attempts Display */}
      <div className="w-full max-w-5xl">
        {stageAttempts.map((stage, idx) => (
          <div key={stage.stage_id} className="mb-8">
            <h3 className="text-xl font-bold mb-4 text-white">
              Stage {idx + 1}: {stage.stage_name}
            </h3>

            <table className="min-w-full bg-white shadow-lg rounded-lg">
              <thead>
                <tr className="bg-gray-200 text-gray-600 text-left">
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Percentage</th>
                  <th className="py-3 px-4">Date Taken</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {stage.attempts.map((attempt) => (
                  <tr key={attempt.history_id} className="border-t">
                    <td className="py-3 px-4 flex items-center gap-2">
                      {getStarRating(attempt.score)}
                    </td>
                    <td className="py-3 px-4 font-medium">
                      <div className="relative w-full bg-gray-200 rounded-full h-6">
                        {/* Progress bar */}
                        <div
                          className="absolute top-0 left-0 h-6 rounded-full bg-yellow-500"
                          style={{ width: `${attempt.score}%` }}
                        ></div>
                        {/* Percentage text inside progress bar */}
                        <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center text-white font-bold">
                          {attempt.score.toFixed(2)}%
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {moment(attempt.date_taken).format(
                        "MMM DD, YYYY, h:mm A"
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        className="flex items-center justify-center text-blue-600 hover:underline"
                        onClick={() => handleViewResultClick(attempt)}
                      >
                        <EyeIcon className="w-5 h-5 text-blue-600 mr-2" />
                        <span>See full result</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      {/* Modal for Viewing Assessment Details */}
      {showModal && selectedAttempt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-lg w-full">
            <h3 className="text-2xl font-bold mb-4 text-center">
              Assessment Details
            </h3>
            <p className="mb-4 text-gray-700">
              <strong>Score:</strong> {selectedAttempt.score}%
            </p>
            <p className="mb-4 text-gray-700">
              <strong>Date Taken:</strong>{" "}
              {moment(selectedAttempt.date_taken).format(
                "MMMM Do YYYY, h:mm:ss a"
              )}
            </p>
            <button
              className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
              onClick={handleCloseModal}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Uncomment if you need animated characters */}
      {/*
      <div className="absolute bottom-4 left-4">
        <MaleAdventurerAnimatedCharacter />
      </div>
      <div className="absolute bottom-4 right-4">
        <FemaleAdventurerAnimatedCharacter />
      </div>
      */}
    </div>
  );
};

export default StudentAssessmentHistory;
