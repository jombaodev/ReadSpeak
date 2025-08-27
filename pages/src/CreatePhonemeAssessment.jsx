import React, { useState } from "react";
import api from "./api";

const CreatePhonemeAssessment = () => {
  const [title, setTitle] = useState("");
  const [inputText, setInputText] = useState("");
  const [phonemeText, setPhonemeText] = useState("");
  const [assessmentType, setAssessmentType] = useState(6);
  const [teacherId, setTeacherId] = useState(localStorage.getItem('id'));
  const [responseMessage, setResponseMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const phonemeTextList = phonemeText.split(",").map((text) => text.trim());

  //   const handleSubmit = async (e) => {
  //     e.preventDefault();

  //     try {
  //       const response = await api.post("/assessments/phoneme", {
  //         title,
  //         input_text: inputText,
  //         assessment_type: assessmentType,
  //         teacher_id: parseInt(teacherId), // Ensure teacher_id is an integer
  //       });

  //       setResponseMessage(`Success! Assessment ID: ${response.data.id}`);
  //       setErrorMessage(""); // Clear any previous errors
  //     } catch (error) {
  //       if (error.response) {
  //         setErrorMessage(`Error: ${error.response.data.detail}`);
  //       } else {
  //         setErrorMessage("An unexpected error occurred.");
  //       }
  //     }
  //   };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post("/assessments/phoneme", {
        title,
        input_text: inputText,
        phoneme_text: phonemeTextList,
        assessment_type: assessmentType,
        teacher_id: parseInt(teacherId, 10), // Convert to integer
      });

      alert(`Success! Assessment uploaded.`);
      setErrorMessage(""); // Clear previous errors

      setTitle("");
      setInputText("");
      setPhonemeText("");
    } catch (error) {
      if (error.response) {
        // Log detailed error response for debugging
        console.error("Error Response:", error.response.data);

        // Extract error message from FastAPI's response
        const errorDetails = error.response.data.detail;
        if (Array.isArray(errorDetails)) {
          // For validation errors, concatenate messages
          const errorMessages = errorDetails
            .map((err) => `${err.loc.join(" -> ")}: ${err.msg}`)
            .join(", ");
          setErrorMessage(`Validation Error: ${errorMessages}`);
        } else {
          // For general errors
          setErrorMessage(`Error: ${errorDetails}`);
        }
      } else {
        // Unexpected error
        console.error("Unexpected Error:", error);
        setErrorMessage("An unexpected error occurred.");
      }
    }
  };

  return (
    <div>
      <h1>Create Phoneme Assessment</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Title:</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Input Text:</label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            required
          />
        </div>
        <button type="submit">Create Assessment</button>
      </form>
      {responseMessage && <p style={{ color: "green" }}>{responseMessage}</p>}
      {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
    </div>
  );
};

export default CreatePhonemeAssessment;
