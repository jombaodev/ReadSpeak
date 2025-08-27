import React, { useRef, useState, useEffect } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import api from "./api";
import useModal from "./useModal";

function TextEditor({ setSelectedSection }) {
  const [title, setTitle] = useState("");
  const [value, setValue] = useState("");
  const [inputText, setInputText] = useState("");
  const [phonemeText, setPhonemeText] = useState("");
  const [assessmentType, setAssessmentType] = useState(1);
  const [teacherId, setTeacherId] = useState(localStorage.getItem("id"));
  const [responseMessage, setResponseMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const quillRef = useRef(null); // create ref for React-Quill instance
  const [types, setTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const { isOpen, Modal, openModal, confirm, cancel } = useModal();

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const phonemeTextList = phonemeText.split(",").map((text) => text.trim());

  const handleSubmit = async (e) => {
    e.preventDefault();

    const quill = quillRef.current.getEditor();
    const plainText = quill.getText().trim();
    setInputText(plainText);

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

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("input_text", plainText);
      formData.append("html_text", value);
      formData.append("phoneme_text", phonemeTextList.join(",")); // Ensure backend splits this
      formData.append("assessment_type", selectedType);
      formData.append("teacher_id", teacherId);

      if (audioFile) {
        formData.append("audio_file", audioFile);
      }

      const response = await api.post("/assessments/phoneme", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setModalMessage("Success! Assessment uploaded.");
      setModalOpen(true);
      setErrorMessage("");

      console.log(formData);
      // Reset form
      setTitle("");
      setValue("");
      setPhonemeText("");
      setAudioFile(null);
    } catch (error) {
      let message = "An unexpected error occurred.";
      if (error.response) {
        const errorDetails = error.response.data.detail;
        if (Array.isArray(errorDetails)) {
          message = errorDetails
            .map((err) => `${err.loc.join(" -> ")}: ${err.msg}`)
            .join(", ");
        } else {
          message = errorDetails;
        }
      }
      setErrorMessage(message);
      setModalMessage(message);
      setModalOpen(true);
    }
  };

  //   try {
  //     const response = await api.post("/assessments/phoneme", {
  //       title,
  //       input_text: plainText,
  //       html_text: value,
  //       phoneme_text: phonemeTextList,
  //       assessment_type: selectedType,
  //       teacher_id: parseInt(teacherId, 10),
  //       audio_file: audioFile,
  //     });

  //     setModalMessage("Success! Assessment uploaded.");
  //     setModalOpen(true);
  //     setErrorMessage("");
  //     setTitle("");
  //     setValue("");
  //     setPhonemeText("");
  //     setAudioFile(null);
  //   } catch (error) {
  //     let message = "An unexpected error occurred.";
  //     if (error.response) {
  //       const errorDetails = error.response.data.detail;
  //       if (Array.isArray(errorDetails)) {
  //         message = errorDetails
  //           .map((err) => `${err.loc.join(" -> ")}: ${err.msg}`)
  //           .join(", ");
  //       } else {
  //         message = errorDetails;
  //       }
  //     }
  //     setErrorMessage(message);
  //     setModalMessage(message);
  //     setModalOpen(true);
  //   }
  // };

  const getType = async () => {
    try {
      await api.get(`/assessments/comprehension/type/`).then((response) => {
        const data = response.data;
        setTypes(data);
      });
    } catch (error) {
      setErrorMessage(
        error.response ? error.response.data.detail : "An error occurred"
      );
    }
  };
  const handleTypeChange = (e) => {
    setSelectedType(e.target.value);
  };

  useEffect(() => {
    getType();
  }, []);

  return (
    <div className="flex justify-center items-center w-full mt-8">
      <div className="w-4/5">
        <form onSubmit={handleSubmit}>
          {/* Title Input Field */}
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

          <select value={selectedType} onChange={(e) => handleTypeChange(e)}>
            <option value="" selected disabled hidden>
              Choose here
            </option>
            {types.map((types) => (
              <option value={types.type_id}>{types.type_name}</option>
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

          {/* Editor Label */}
          <label className="mt-5 block text-lg font-semibold mb-4">
            Add a Story
          </label>

          {/* Text Editor */}
          <ReactQuill
            ref={quillRef}
            theme="snow"
            value={value}
            onChange={setValue}
            style={{ height: "450px" }}
            className="bg-white "
          />

          {/* Add Button */}
          <div className="flex justify-end mt-4">
            <button
              type="button"
              className="text-gray-700 font-bold hover:underline mt-12 px-4 py-2 rounded"
              onClick={() => setSelectedSection("PronunciationAssessmentList")}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-green-500 text-white mt-12 px-4 py-2 rounded hover:bg-green-600"
            >
              Save
            </button>
          </div>
        </form>
        {/* Modal Component */}
        {modalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full">
              <p className="text-lg font-semibold">{modalMessage}</p>
              <button
                className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                onClick={() => setModalOpen(false)}
              >
                OK
              </button>
            </div>
          </div>
        )}
      </div>
      <Modal />
    </div>
  );
}

export default TextEditor;
