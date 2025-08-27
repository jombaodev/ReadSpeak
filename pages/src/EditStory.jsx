import React, { useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

function EditStory({ storyTitle, onBack }) {
  const [title, setTitle] = useState(storyTitle || ""); // Initialize with the passed title
  const [value, setValue] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const handleSave = () => {
    const strippedValue = value.replace(/<(.|\n)*?>/g, "").trim();
  
    if (!title.trim()) {
      setModalMessage("Story title cannot be empty.");
      setModalOpen(true);
      console.log("Modal Message:", "Story title cannot be empty.");
      return;
    }
  
    if (!strippedValue) {
      setModalMessage("Story content cannot be empty.");
      setModalOpen(true);
      console.log("Modal Message:", "Story content cannot be empty.");
      return;
    }
  
    // If all is good, proceed with save logic
    console.log("Saving story:", { title, value });
  
    // You can call a prop or API here to handle the save
  };
  

  return (
    <div className="flex justify-center items-center w-full mt-8">
      <div className="w-4/5 flex flex-col">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="self-start mb-4 p-2 rounded-full bg-gray-100 hover:bg-gray-200 shadow-md"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        {/* Title Input Field */}
        <label className="block text-2xl font-semibold mb-4">Story Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter the title here"
          className="w-full p-2 border border-gray-300 rounded mb-8 text-lg"
        />

        {/* Editor Label */}
        <label className="block text-lg font-semibold mb-4">Edit Story</label>
        
        {/* Text Editor */}
        <ReactQuill
          theme="snow"
          value={value}
          onChange={setValue}
          style={{ height: "450px" }}
          className="bg-white"
        />
        
        {/* Save Button */}
{/* Save Button */}
<div className="flex justify-end mt-14">
  <button
    className="bg-green-500 text-white px-10 py-2 rounded hover:bg-green-600"
    onClick={handleSave} // Connect the handleSave function here
  >
    Save
  </button>
</div>

      </div>
    </div>
  );
}

export default EditStory;
