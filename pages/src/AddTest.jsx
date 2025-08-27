import React, { useState } from "react";

const AddTest = ({ onBack }) => { // Use onBack for handling the view change
  const [stories] = useState([
    { title: "The Brave Rabbit" },
    { title: "The Lost Treasure" },
    { title: "The Enchanted Forest" },
    { title: "Adventures in Space" },
    { title: "The Secret Island" },
    { title: "The Hidden Kingdom" },
    { title: "The Phantom Knight" },
    { title: "Mystery of the Blue Gem" },
  ]);

  const [selectedStory, setSelectedStory] = useState("");
  const [questions, setQuestions] = useState([
    {
      question: "",
      options: ["", ""], // Start with 2 options
      correctAnswer: null, // Initially no correct answer
    },
  ]);

  const handleStoryChange = (event) => {
    setSelectedStory(event.target.value); // Set selected story
  };

  const handleQuestionChange = (index, newQuestion) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index].question = newQuestion;
    setQuestions(updatedQuestions);
  };

  const handleOptionChange = (qIndex, oIndex, newOption) => {
    const updatedQuestions = [...questions];
    updatedQuestions[qIndex].options[oIndex] = newOption;
    setQuestions(updatedQuestions);
  };

  const handleCorrectAnswerChange = (qIndex, oIndex) => {
    const updatedQuestions = [...questions];
    updatedQuestions[qIndex].correctAnswer = oIndex; // Set the correct answer
    setQuestions(updatedQuestions);
  };

  const addOption = (qIndex) => {
    const updatedQuestions = [...questions];
    updatedQuestions[qIndex].options.push(""); // Add a new empty option
    setQuestions(updatedQuestions);
  };

  const removeOption = (qIndex, oIndex) => {
    setQuestions((prevQuestions) => {
      const updatedQuestions = [...prevQuestions];
      updatedQuestions[qIndex].options.splice(oIndex, 1);
      return updatedQuestions;
    });
  };

  const removeQuestion = (qIndex) => {
    setQuestions((prevQuestions) => {
      const updatedQuestions = [...prevQuestions];
      updatedQuestions.splice(qIndex, 1);
      return updatedQuestions;
    });
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        question: "",
        options: ["", ""], // New question starts with 2 options
        correctAnswer: null, // No correct answer for new question
      },
    ]);
  };

  return (
    <div className="p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-3xl font-bold mb-4">Add Test</h2>

      {/* Dropdown to select a story */}
      <div className="mb-6">
        <label className="block font-semibold text-lg mb-2">
          Select a Story
        </label>
        <select
          value={selectedStory}
          onChange={handleStoryChange}
          className="w-full border border-gray-300 p-2 rounded-md"
        >
          <option value="">-- Select a Story --</option>
          {stories.map((story, index) => (
            <option key={index} value={story.title}>
              {story.title}
            </option>
          ))}
        </select>
      </div>

      {/* Display the selected story */}
      {selectedStory && (
        <div className="mb-6">
          <h3 className="text-2xl font-semibold text-purple-600">
            Test for {selectedStory}
          </h3>
        </div>
      )}

      {/* Scrollable Wrapper for Questions with hidden scrollbar */}
      <div
        className="max-h-[400px] overflow-y-auto mb-6 w-4/5 mx-auto pr-4"
        style={{
          scrollbarWidth: "none", /* For Firefox */
          msOverflowStyle: "none", /* For Internet Explorer */
        }}
      >
        <style>
          {`
            /* Hide scrollbar for WebKit-based browsers (Chrome, Safari) */
            .scroll-container::-webkit-scrollbar {
              display: none;
            }
          `}
        </style>
        {/* Add Questions */}
        {questions.map((q, qIndex) => (
          <div key={qIndex} className="mb-8">
            <div className="flex justify-between mb-2">
              <label className="block font-semibold text-lg">
                Question {qIndex + 1}
              </label>
              <button
                onClick={() => removeQuestion(qIndex)}
                className="text-red-600 hover:underline text-sm"
                title="Delete this question" // Tooltip text
              >
                Delete Question
              </button>
            </div>
            <input
              type="text"
              value={q.question}
              onChange={(e) => handleQuestionChange(qIndex, e.target.value)}
              className="w-full border border-gray-300 p-2 rounded-md mb-4"
              placeholder="Type your question here"
            />

            {q.options.map((option, oIndex) => (
              <div key={oIndex} className="flex items-center mb-2">
                <input
                  type="radio"
                  name={`question-${qIndex}`}
                  className="mr-2"
                  disabled
                />
                <input
                  type="text"
                  value={option}
                  onChange={(e) =>
                    handleOptionChange(qIndex, oIndex, e.target.value)
                  }
                  className="w-1/4 border border-gray-300 p-2 rounded-md"
                  placeholder={`Option ${oIndex + 1}`}
                />

                {/* Correct Answer Checkbox */}
                <input
                  type="checkbox"
                  checked={q.correctAnswer === oIndex}
                  onChange={() => handleCorrectAnswerChange(qIndex, oIndex)}
                  className="ml-2"
                  title="Make this as the correct answer" // Tooltip text
                />

                <button
                  onClick={() => removeOption(qIndex, oIndex)}
                  className="ml-10 text-red-600 hover:underline"
                  title="Remove this option" // Tooltip text
                >
                  Remove
                </button>
              </div>
            ))}

            <button
              onClick={() => addOption(qIndex)}
              className="text-purple-600 text-sm hover:underline"
              title="Add another option" // Tooltip text
            >
              + Add option
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={addQuestion}
        className="flex items-center text-purple-600 hover:underline mb-6"
        title="Add another question" // Tooltip text
      >
        <span className="mr-2">+</span> Add question
      </button>

      <div className="flex justify-between">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
        >
          Back
        </button>

        <button className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700">
          Save
        </button>
      </div>
    </div>
  );
};

export default AddTest;
