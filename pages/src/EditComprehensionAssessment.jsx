import React, { useState, useEffect, useRef } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { PlusIcon, TrashIcon, CheckCircleIcon } from "@heroicons/react/outline";

import api from "./api";
import useModal from "./useModal";

const EditComprehensionAssessment = ({ setSelectedSection, ids }) => {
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
  // const [teacherId, setTeacherId] = useState(localStorage.getItem("id"));
  const [responseMessage, setResponseMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [types, setTypes] = useState([]);
  const [value, setValue] = useState("");
  const [selectedType, setSelectedType] = useState(null);
  const quillRef = useRef(null); // create ref for React-Quill instance
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const { isOpen, Modal, openModal, confirm, cancel } = useModal();

  useEffect(() => {
    getAssessment();
    getType();
  }, []);

  // const getAssessment = async () => {
  //   try {
  //     const response = await api.get(`/assessments/comprehension/${ids}`);
  //     const data = response.data;
  //     setQuiz(data);
  //     setSelectedType(data.assessment_type);
  //     setValue(data.story);
  //   } catch (error) {
  //     setModalMessage("Error fetching assessment data.");
  //     setModalOpen(true);
  //   }
  // };

  // const getType = async () => {
  //   try {
  //     const response = await api.get(`/assessments/comprehension/type/`);
  //     setTypes(response.data);
  //   } catch (error) {
  //     setModalMessage("Error fetching assessment types.");
  //     setModalOpen(true);
  //   }
  // };

  const handleTitleChange = (e) => {
    setQuiz({ ...quiz, title: e.target.value });
  };

  const handleTypeChange = (e) => {
    setSelectedType(e.target.value);
  };

  const handleQuestionChange = (index, e) => {
    const updatedQuestions = [...quiz.questions];
    updatedQuestions[index].question_text = e.target.value;
    setQuiz({ ...quiz, questions: updatedQuestions });
  };

  const handleChoiceChange = (qIndex, cIndex, e) => {
    const updatedQuestions = [...quiz.questions];
    updatedQuestions[qIndex].choices[cIndex].choice_text = e.target.value;
    setQuiz({ ...quiz, questions: updatedQuestions });
  };

  const removeOption = (qIndex, cIndex) => {
    const updatedQuestions = [...quiz.questions];
    updatedQuestions[qIndex].choices.splice(cIndex, 1);
    setQuiz({ ...quiz, questions: updatedQuestions });
  };

  const removeQuestion = (qIndex) => {
    const updatedQuestions = [...quiz.questions];
    updatedQuestions.splice(qIndex, 1);
    setQuiz({ ...quiz, questions: updatedQuestions });
  };

  const addQuestion = () => {
    const newQuestion = {
      question_text: "",
      choices: [
        {
          choice_text: "",
          is_correct: false,
        },
      ],
    };
    setQuiz({ ...quiz, questions: [...quiz.questions, newQuestion] });
  };

  const addChoice = (qIndex) => {
    const updatedQuestions = [...quiz.questions];
    const newChoice = {
      choice_text: "",
      is_correct: false,
    };
    updatedQuestions[qIndex].choices.push(newChoice);
    setQuiz({ ...quiz, questions: updatedQuestions });
  };

  const setCorrectAnswer = (qIndex, cIndex) => {
    const updatedQuestions = [...quiz.questions];
    updatedQuestions[qIndex].choices.forEach((choice, index) => {
      choice.is_correct = index === cIndex;
    });
    setQuiz({ ...quiz, questions: updatedQuestions });
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   try {
  //     const response = await api.put(`/assessments/comprehension/edit/${ids}`, {
  //       title: quiz.title,
  //       story: value,
  //       assessment_type: selectedType,
  //       questions: quiz.questions,
  //     });

  //     alert(`Success! Assessment Edited.`);
  //     setErrorMessage(""); // Clear previous errors

  //     //clear forms
  //     // setTitle("");
  //     // setValue("");
  //     // setPhonemeText("");
  //   } catch (error) {
  //     if (error.response) {
  //       // Log detailed error response for debugging
  //       console.error("Error Response:", error.response.data);

  //       // Extract error message from FastAPI's response
  //       const errorDetails = error.response.data.detail;
  //       if (Array.isArray(errorDetails)) {
  //         // For validation errors, concatenate messages
  //         const errorMessages = errorDetails
  //           .map((err) => `${err.loc.join(" -> ")}: ${err.msg}`)
  //           .join(", ");
  //         setErrorMessage(`Validation Error: ${errorMessages}`);
  //       } else {
  //         // For general errors
  //         setErrorMessage(`Error: ${errorDetails}`);
  //       }
  //     } else {
  //       // Unexpected error
  //       console.error("Unexpected Error:", error);
  //       setErrorMessage("An unexpected error occurred.");
  //     }
  //   }
  // };

  const validateForm = () => {
    if (!quiz.title.trim()) return "Title is required.";
    if (!value.trim()) return "Story is required.";
    if (!selectedType) return "Please select an assessment type.";

    for (let i = 0; i < quiz.questions.length; i++) {
      if (!quiz.questions[i].question_text.trim())
        return `Question ${i + 1} is required.`;

      if (quiz.questions[i].choices.length === 0)
        return `Question ${i + 1} must have at least one choice.`;

      let hasCorrectAnswer = false;
      for (let j = 0; j < quiz.questions[i].choices.length; j++) {
        if (!quiz.questions[i].choices[j].choice_text.trim())
          return `Choice ${j + 1} in Question ${i + 1} is required.`;
        if (quiz.questions[i].choices[j].is_correct) hasCorrectAnswer = true;
      }

      if (!hasCorrectAnswer)
        return `Question ${i + 1} must have a correct answer.`;
    }

    return null; // No validation errors
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Run validation check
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
      const response = await api.put(`/assessments/comprehension/edit/${ids}`, {
        title: quiz.title,
        story: value,
        assessment_type: selectedType,
        questions: quiz.questions,
      });

      // Show success message in modal
      setModalMessage("Success! Assessment Edited.");
      setModalOpen(true);

      setErrorMessage(""); // Clear previous errors
    } catch (error) {
      let errorMsg = "An unexpected error occurred.";

      if (error.response) {
        console.error("Error Response:", error.response.data);

        const errorDetails = error.response.data.detail;
        if (Array.isArray(errorDetails)) {
          errorMsg = `Validation Error: ${errorDetails
            .map((err) => `${err.loc.join(" -> ")}: ${err.msg}`)
            .join(", ")}`;
        } else {
          errorMsg = `Error: ${errorDetails}`;
        }
      }

      // Show error message in modal
      setModalMessage(errorMsg);
      setModalOpen(true);
    }
  };

  const showModal = (message) => {
    setModalMessage(message);
    setModalOpen(true);
  };

  useEffect(() => {
    getAssessment();
    getType();
  }, []);

  const getAssessment = async () => {
    try {
      const response = await api.get(`/assessments/comprehension/${ids}`);
      setQuiz(response.data);
      setSelectedType(response.data.assessment_type);
      setValue(response.data.story);
    } catch (error) {
      showModal("Error fetching assessment data.");
    }
  };

  const getType = async () => {
    try {
      const response = await api.get(`/assessments/comprehension/type/`);
      setTypes(response.data);
    } catch (error) {
      showModal("Error fetching assessment types.");
    }
  };

  return (
    <div className="flex justify-center items-center w-full mt-8">
      {/* Back Button */}
      <div className="self-start mb-7 p-7 flex items-center">
        <button
          type="button"
          className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
          onClick={() => setSelectedSection("ComprehensionAssessmentList")}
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
          {/* <span className="sr-only">Go back</span> */}
        </button>
        <span className="ml-2 text-md font-bold text-gray-800"></span>
      </div>
      <div className="w-4/5">
        {/* Title Input Field */}
        <label className="block text-2xl font-semibold mb-4">
          Comprehension
        </label>

        <input
          type="text"
          value={quiz.title}
          onChange={handleTitleChange}
          placeholder="Enter the title here"
          className="w-full p-3 mb-4 border border-gray-300 rounded-md text-lg"
        />

        <select
          value={selectedType}
          onChange={(e) => handleTypeChange(e)}
          className="w-full p-3 border border-gray-300 rounded-md"
        >
          {types.map((types) => (
            <option value={types.type_id}>{types.type_name}</option>
          ))}
        </select>

        {/* Editor Label */}
        <label className="block text-lg font-semibold py-5">Add a Story</label>

        {/* Text Editor for story */}
        <ReactQuill
          ref={quillRef}
          theme="snow"
          value={value}
          onChange={setValue}
          style={{ height: "300px", marginBottom: "70px" }}
          className="bg-white mb-12"
        />

        {/* {quiz.questions.map((question, qIndex) => (
          <div
            key={qIndex}
            style={{
              marginBottom: "20px",
              padding: "10px",
              border: "1px solid #ccc",
            }}
          >
            <label>
              Question {qIndex + 1}:
              <input
                type="text"
                value={question.question_text}
                onChange={(e) => handleQuestionChange(qIndex, e)}
                placeholder="Enter question text"
              />
              <button
                type="button"
                onClick={() => removeQuestion(qIndex)}
                style={{
                  marginLeft: "10px",
                  color: "red",
                }}
              >
                Remove Question
              </button>
            </label>
            <div>
              {question.choices.map((choice, cIndex) => (
                <div key={cIndex} style={{ marginLeft: "20px" }}>
                  <label>
                    Choice {cIndex + 1}:
                    <input
                      type="text"
                      value={choice.choice_text}
                      onChange={(e) => handleChoiceChange(qIndex, cIndex, e)}
                      placeholder="Enter choice text"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setCorrectAnswer(qIndex, cIndex)}
                    style={{
                      marginLeft: "10px",
                      backgroundColor: choice.is_correct ? "green" : "gray",
                      color: "white",
                    }}
                  >
                    {choice.is_correct ? "Correct Answer" : "Set Correct"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeOption(qIndex, cIndex)}
                    style={{
                      marginLeft: "10px",
                      color: "red",
                    }}
                  >
                    Remove Option
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => addChoice(qIndex)}>
                Add Choice
              </button>
            </div>
          </div>
        ))} */}

        {/* Questions and Choices */}
        <div className="questions-container mb-6 p-4 border border-gray-300 rounded-md overflow-y-auto max-h-96">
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
                  onClick={() => removeQuestion(qIndex)}
                  className="text-red-500 hover:text-red-600"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>

              <input
                type="text"
                value={question.question_text}
                onChange={(e) => handleQuestionChange(qIndex, e)}
                placeholder="Enter question text"
                className="w-full p-3 mb-2 border border-gray-300 rounded-md"
              />

              <div className="mb-4">
                {question.choices.map((choice, cIndex) => (
                  <div key={cIndex} className="flex items-center mb-2">
                    <input
                      type="text"
                      value={choice.choice_text}
                      onChange={(e) => handleChoiceChange(qIndex, cIndex, e)}
                      placeholder={`Choice ${cIndex + 1}`}
                      className="w-3/4 p-2 border border-gray-300 rounded-md"
                    />
                    <button
                      onClick={() => setCorrectAnswer(qIndex, cIndex)}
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
                      onClick={() => removeOption(qIndex, cIndex)}
                      className="ml-2 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={() => addChoice(qIndex)}
                className="flex text-green-600 font-bold px-4 py-2 rounded-md hover:bg-gray-100"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Choice
              </button>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            onClick={addQuestion}
            className="flex font-bold text-green-600 px-6 py-2 rounded-md hover:bg-gray-100"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Question
          </button>
        </div>

        {/* Add Button */}
        <div className="flex justify-end mt-4">
          <button
            type="submit"
            onClick={handleSubmit}
            className="bg-green-500 text-white mt-12 px-4 py-2 rounded hover:bg-green-600"
          >
            Save
          </button>
        </div>
        {responseMessage && <p style={{ color: "green" }}>{responseMessage}</p>}
        {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-1/3 relative">
            <p className="mb-4 text-center">{modalMessage}</p>
            <button
              onClick={() => setModalOpen(false)}
              className="bg-blue-500 text-white px-4 py-2 rounded w-full hover:bg-blue-600"
            >
              Close
            </button>
          </div>
        </div>
      )}
      <Modal />
    </div>
  );
};

export default EditComprehensionAssessment;
