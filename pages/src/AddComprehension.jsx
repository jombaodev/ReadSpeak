import React, { useState, useEffect, useRef } from "react";
import { PlusIcon, TrashIcon, CheckCircleIcon } from "@heroicons/react/outline";
import api from "./api";
import ReactQuill from "react-quill";
import { useNavigate } from "react-router-dom";
import ComprehensionAssessmentList from "./ComprehensionAssessmentList";
import useModal from "./useModal";

const AddComprehension = ({ onBack }) => {
  const [quiz, setQuiz] = useState({
    title: "",
    assessment_type: "",
    questions: [
      {
        question_text: "",
        choices: [
          {
            choice_text: "",
            is_correct: false,
          },
        ],
      },
    ],
  });
  const [responseMessage, setResponseMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [types, setTypes] = useState([]);
  const [selectedType, setSelectedType] = useState("");
  const [modalMessage, setModalMessage] = useState(null);
  const { isOpen, Modal, openModal, confirm, cancel } = useModal();
  const quillRef = useRef(null);
  const [value, setValue] = useState("");
  const navigate = useNavigate();

  const handleBack = () => {
    if (typeof onBack === "function") {
      onBack();
    } else {
      console.warn("onBack is not provided.");
    }
  };

  useEffect(() => {
    getType();
  }, []);

  const getType = async () => {
    try {
      const response = await api.get("/assessments/comprehension/type/");
      setTypes(response.data);
    } catch (error) {
      setModalMessage(
        error.response ? error.response.data.detail : "An error occurred"
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if required fields are empty
    if (!quiz.title || !selectedType || !value.trim()) {
      openModal(
        "Error",
        "Please fill out all required fields before submitting."
      );
      return;
    }

    if (!quiz.questions.length) {
      openModal("Error", "At least one question is required.");
      return;
    }

    for (let i = 0; i < quiz.questions.length; i++) {
      const question = quiz.questions[i];

      // Must have non-empty question text
      if (!question.question_text.trim()) {
        openModal("Error", `Question ${i + 1} must have a question text.`);
        return;
      }

      // Must have at least 2 choices
      if (question.choices.length < 2) {
        openModal("Error", `Question ${i + 1} must have at least two choices.`);
        return;
      }

      // Must have at least one correct choice
      const hasCorrectChoice = question.choices.some(
        (choice) => choice.is_correct
      );
      if (!hasCorrectChoice) {
        openModal(
          "Error",
          `Question ${i + 1} must have at least one correct answer.`
        );
        return;
      }

      // Each choice must have non-empty text
      for (let j = 0; j < question.choices.length; j++) {
        if (!question.choices[j].choice_text.trim()) {
          openModal(
            "Error",
            `Choice ${j + 1} in Question ${i + 1} must have text.`
          );
          return;
        }
      }
    }

    try {
      await api.post("/assessments/comprehension/", {
        title: quiz.title,
        assessment_type: selectedType,
        questions: quiz.questions,
        story: value,
      });

      setModalMessage("Success! Assessment uploaded.");
      setTimeout(() => {
        setModalMessage(null);
        if (typeof onBack === "function") {
          onBack();
        }
      }, 2000);
    } catch (error) {
      openModal("Error", "An error occurred while submitting the form.");
    }
  };

  const handleTitleChange = (e) => {
    setQuiz({ ...quiz, title: e.target.value });
  };

  const handleTypeChange = (e) => {
    setSelectedType(e.target.value);
  };

  return (
    <div className="container mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-6">Add Test</h2>

      {/* Title Input Field */}
      <input
        type="text"
        value={quiz.title}
        onChange={handleTitleChange}
        placeholder="Enter the title here"
        className="w-full p-3 mb-4 border border-gray-300 rounded-md text-lg"
      />

      {/* Test Type Dropdown */}
      <div className="mb-6">
        <label className="block text-lg font-semibold mb-2">
          This test is for
        </label>
        <select
          value={selectedType}
          onChange={handleTypeChange}
          className="w-full p-3 border border-gray-300 rounded-md"
        >
          <option value="" disabled required>
            Choose test type
          </option>
          {types.map((type) => (
            <option key={type.type_id} value={type.type_id}>
              {type.type_id} - {type.type_name}
            </option>
          ))}
        </select>
      </div>

      {/* Editor Label */}
      <label className="block text-lg font-semibold py-5">Add a Story</label>

      {/* Text Editor */}
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value}
        onChange={setValue}
        style={{ height: "300px", marginBottom: "70px" }}
        className="bg-white mb-12"
      />

      {/* Questions and Choices */}
      <div className="questions-container mb-6 p-4 border border-gray-300 rounded-md overflow-y-auto max-h-112">
        {quiz.questions.map((question, qIndex) => (
          <div
            key={qIndex}
            className="mb-6 p-4 border border-gray-300 rounded-md"
          >
            <div className="flex justify-between items-center">
              <label className="block text-lg mb-2">
                Question {qIndex + 1}
              </label>
              <button
                onClick={() => {
                  const updatedQuestions = [...quiz.questions];
                  updatedQuestions.splice(qIndex, 1); // Remove the question
                  setQuiz({ ...quiz, questions: updatedQuestions });
                }}
                className="text-red-500 hover:text-red-600"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            </div>

            <input
              type="text"
              value={question.question_text}
              onChange={(e) => {
                const updatedQuestions = [...quiz.questions];
                updatedQuestions[qIndex].question_text = e.target.value;
                setQuiz({ ...quiz, questions: updatedQuestions });
              }}
              placeholder="Enter question text"
              className="w-full p-3 mb-2 border border-gray-300 rounded-md"
            />

            <div className="mb-4">
              {question.choices.map((choice, cIndex) => (
                <div key={cIndex} className="flex items-center mb-2">
                  <input
                    type="text"
                    value={choice.choice_text}
                    onChange={(e) => {
                      const updatedQuestions = [...quiz.questions];
                      updatedQuestions[qIndex].choices[cIndex].choice_text =
                        e.target.value;
                      setQuiz({ ...quiz, questions: updatedQuestions });
                    }}
                    placeholder={`Choice ${cIndex + 1}`}
                    className="w-3/4 p-2 border border-gray-300 rounded-md"
                  />
                  <button
                    onClick={() => {
                      const updatedQuestions = [...quiz.questions];
                      updatedQuestions[qIndex].choices[cIndex].is_correct =
                        !choice.is_correct;
                      setQuiz({ ...quiz, questions: updatedQuestions });
                    }}
                    className={`ml-2 px-4 py-2 rounded-md ${
                      choice.is_correct ? "bg-green-500" : "bg-gray-300"
                    }`}
                  >
                    {choice.is_correct ? (
                      <CheckCircleIcon className="h-5 w-5 text-white" />
                    ) : (
                      "Set Correct"
                    )}
                  </button>
                  <button
                    onClick={() => {
                      const updatedQuestions = [...quiz.questions];
                      updatedQuestions[qIndex].choices.splice(cIndex, 1); // Remove the choice
                      setQuiz({ ...quiz, questions: updatedQuestions });
                    }}
                    className="ml-2 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                const updatedQuestions = [...quiz.questions];
                updatedQuestions[qIndex].choices.push({
                  choice_text: "",
                  is_correct: false,
                });
                setQuiz({ ...quiz, questions: updatedQuestions });
              }}
              className="flex text-green-600 font-bold px-4 py-2 rounded-md hover:bg-gray-100"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Add Choice
            </button>
          </div>
        ))}
      </div>

      {/* Add Question Button */}
      <button
        onClick={() => {
          setQuiz({
            ...quiz,
            questions: [
              ...quiz.questions,
              {
                question_text: "",
                choices: [{ choice_text: "", is_correct: false }],
              },
            ],
          });
        }}
        className="flex font-bold text-green-600 px-6 py-2 rounded-md hover:bg-gray-100"
      >
        <PlusIcon className="h-5 w-5 mr-2" />
        Add Question
      </button>

      <div className="flex justify-between mt-6">
        {/* <button
  onClick={() => navigate(-1)} // Navigate back to the previous page
  className="px-6 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
>
  Back
</button> */}

        <button
          onClick={handleSubmit}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Save Test
        </button>
      </div>

      {modalMessage && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <p className="mb-4">{modalMessage}</p>
            <button
              onClick={() => setModalMessage(null)}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-700"
            >
              OK
            </button>
          </div>
        </div>
      )}
      <Modal />
    </div>
  );
};

export default AddComprehension;
