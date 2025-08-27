import React, { useRef, useState, useEffect } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import api from "./api";
import useModal from "./useModal";

const Modal = ({ message, onClose, isError }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 z-50">
    <div className="bg-white p-6 rounded shadow-lg max-w-sm w-full relative">
      <p className={isError ? "text-red-600" : "text-green-600"}>{message}</p>
      <button
        className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        onClick={onClose}
      >
        Close
      </button>
    </div>
  </div>
);

const EditPhonemeAssessment = ({ setSelectedSection, ids }) => {
  const [title, setTitle] = useState("");
  const [phonemeText, setPhonemeText] = useState("");
  const [assessmentType, setAssessmentType] = useState(1);
  const [teacherId] = useState(localStorage.getItem("id"));
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [value, setValue] = useState("");
  const quillRef = useRef(null);
  const [types, setTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const { isOpen, Modal, openModal, confirm, cancel } = useModal();
  useEffect(() => {
    getAssessment();
    getType();
  }, []);

  const getAssessment = async () => {
    try {
      const response = await api.get(`/assessments/${ids}`);
      const data = response.data;
      setTitle(data.assessment_title);
      setValue(data.text_html);
      setSelectedType(data.assessment_type);
      setAudioFile(data.audio_url);
    } catch (error) {
      setMessage(
        error.response ? error.response.data.detail : "An error occurred"
      );
      setIsError(true);
    }
  };

  const getType = async () => {
    try {
      const response = await api.get(`/assessments/comprehension/type/`);
      setTypes(response.data);
    } catch (error) {
      setMessage(
        error.response ? error.response.data.detail : "An error occurred"
      );
      setIsError(true);
    }
  };

  const handleTypeChange = (e) => {
    setSelectedType(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const quill = quillRef.current.getEditor();
    const plainText = quill.getText();

    if (!title.trim()) {
      openModal("Error", "Please fill out the Story Title field.");
      return;
    }

    if (!selectedType) {
      openModal("Error", "Please select a story type.");
      return;
    }

    if (!plainText || plainText === "" || plainText === "\n") {
      openModal("Error", "Please enter story content.");
      return;
    }

    if (!audioFile) {
      openModal("Error", "Please select an audio file.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("input_text", plainText);
      formData.append("html_text", value);
      formData.append("assessment_type", selectedType);
      if (audioFile instanceof File) {
        formData.append("audio_file", audioFile); // Only if it's a File object (new file)
      }

      await api.put(`/assessments/edit/${ids}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      openModal("Success! Changes Applied!");
      setIsError(false);
    } catch (error) {
      const errorDetails = error.response
        ? error.response.data.detail
        : "An unexpected error occurred.";
      setMessage(errorDetails);
      setIsError(true);
    }
  };

  return (
    <div className="flex justify-center items-center w-full mt-8 relative">
      {message && (
        <Modal
          message={message}
          onClose={() => setMessage("")}
          isError={isError}
        />
      )}
      <div className="w-4/5">
        <form onSubmit={handleSubmit}>
          <label className="block text-2xl font-semibold mb-4">
            Story Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter the title here"
            className="w-full p-2 border border-gray-300 rounded mb-8 text-lg"
          />

          <select
            value={selectedType}
            onChange={handleTypeChange}
            className="w-full p-2 border rounded mb-4"
          >
            {types.map((type) => (
              <option key={type.type_id} value={type.type_id}>
                {type.type_name}
              </option>
            ))}
          </select>

          {/* Audio Upload */}
          <label className="block mt-6 mb-2 font-semibold">Audio File</label>
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => setAudioFile(e.target.files[0])}
            className="mb-4"
            
          />

          <label className="block text-lg font-semibold mb-4">Edit Story</label>
          <div className="relative">
            <ReactQuill
              ref={quillRef}
              theme="snow"
              value={value}
              onChange={setValue}
              style={{ height: "450px" }}
              className="bg-white z-10"
            />
          </div>

          <div className="flex justify-end mt-4 gap-8">
            <button
              type="button"
              className="text-gray-700 font-bold hover:underline mt-12 px-4 py-2 rounded"
              onClick={() => setSelectedSection("PronunciationAssessmentList")}
            >
              Back
            </button>
            <button
              type="submit"
              className="bg-green-500 text-white mt-12 px-4 py-2 rounded hover:bg-green-600"
            >
              Save
            </button>
          </div>
        </form>
      </div>
      <Modal />
    </div>
  );
};

export default EditPhonemeAssessment;
