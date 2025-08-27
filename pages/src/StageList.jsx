import React, { useEffect, useState } from "react";
import api from "./api";
import {
  SortableContainer,
  SortableElement,
  SortableHandle,
} from "react-sortable-hoc";
import { arrayMoveImmutable as arrayMove } from "array-move";
import { GripVertical, TrashIcon, ArrowLeft } from "lucide-react";

const EditStages = ({ selectedLevel, setSelectedSection }) => {
  const [stages, setStages] = useState([]);
  const [error, setErrorMessage] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [availableAssessments, setAvailableAssessments] = useState([]);
  const [sequenceError, setSequenceError] = useState(null);
  const [deleteStage, setDeleteStage] = useState(null);
  const [isModified, setIsModified] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null); // Success/Error message state

  useEffect(() => {
    const fetchStagesAndAssessments = async () => {
      try {
        const stagesResponse = await api.get(`/stages/${selectedLevel}`);
        setStages(stagesResponse.data);

        const compAssessmentsResponse = await api.get(
          `/assessments/comprehension/type/${selectedLevel}`
        );
        const compAssessments = compAssessmentsResponse.data.map(
          (assessment) => ({ ...assessment, type: "comprehension" })
        );

        const proAssessmentsResponse = await api.get(
          `/assessments/pronunciation/type/${selectedLevel}`
        );
        const proAssessments = proAssessmentsResponse.data.map(
          (assessment) => ({ ...assessment, type: "pronunciation" })
        );

        const allAssessments = [...compAssessments, ...proAssessments];
        const stageAssessmentIds = stagesResponse.data.map(
          (stage) =>
            stage.pronunciation_assessment_id || stage.comp_assessment_id
        );
        const filteredAssessments = allAssessments.filter(
          (assessment) =>
            !stageAssessmentIds.includes(
              assessment.comp_assessment_id || assessment.assessment_id
            )
        );

        setAvailableAssessments(filteredAssessments);
        setErrorMessage("");
      } catch (error) {
        setErrorMessage("Failed to fetch stages or assessments.");
      }
    };

    fetchStagesAndAssessments();
  }, [selectedLevel]);

  const onSortEnd = ({ oldIndex, newIndex }) => {
    if (oldIndex !== newIndex) {
      const updatedStages = arrayMove([...stages], oldIndex, newIndex).map(
        (stage, index) => ({ ...stage, stage_sequence: index + 1 })
      );
      setStages(updatedStages);
      setIsModified(true);
    }
  };

  const validateSequence = (stages) => {
    const hasDuplicate = stages.some(
      (stage, index) =>
        stages.findIndex((s) => s.stage_sequence === stage.stage_sequence) !==
        index
    );
    return hasDuplicate ? "Duplicate stage sequence detected." : null;
  };

  const handleAddStage = (assessment) => {
    const newStage = {
      stage_id: null,
      stage_name: assessment.assessment_title,
      level_requirement: selectedLevel,
      stage_sequence: stages.length + 1,
      comp_assessment_id:
        assessment.type === "comprehension"
          ? assessment.comp_assessment_id
          : null,
      pronunciation_assessment_id:
        assessment.type === "pronunciation" ? assessment.assessment_id : null,
    };

    const updatedStages = [...stages, newStage];
    const sequenceError = validateSequence(updatedStages);
    if (sequenceError) {
      setSequenceError(sequenceError);
    } else {
      setSequenceError(null);
    }

    setStages(updatedStages);
    setAvailableAssessments((prevAvailableAssessments) =>
      prevAvailableAssessments.filter(
        (a) =>
          (assessment.type === "comprehension" &&
            a.comp_assessment_id !== assessment.comp_assessment_id) ||
          (assessment.type === "pronunciation" &&
            a.assessment_id !== assessment.assessment_id)
      )
    );
    setIsModified(true);
    closeModal();
  };

  const handleDeleteStage = (stageToDelete) => {
    const updatedStages = stages.filter((stage) => stage !== stageToDelete);
    updatedStages.forEach((stage, idx) => (stage.stage_sequence = idx + 1));
    setStages(updatedStages);
    setDeleteStage(null);
    setIsDeleteModalOpen(false);
    setIsModified(true);

    if (stageToDelete.comp_assessment_id) {
      setAvailableAssessments((prev) => [
        ...prev,
        {
          comp_assessment_id: stageToDelete.comp_assessment_id,
          assessment_title: stageToDelete.stage_name,
          type: "comprehension",
        },
      ]);
    } else if (stageToDelete.pronunciation_assessment_id) {
      setAvailableAssessments((prev) => [
        ...prev,
        {
          assessment_id: stageToDelete.pronunciation_assessment_id,
          assessment_title: stageToDelete.stage_name,
          type: "pronunciation",
        },
      ]);
    }
  };

  const openDeleteModal = (stage) => {
    setDeleteStage(stage);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (deleteStage) {
      handleDeleteStage(deleteStage);
    }
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);
  const closeDeleteModal = () => setIsDeleteModalOpen(false);

  const handleSaveStages = async () => {
    try {
      await api.put(`/stages/${selectedLevel}`, stages);
      setSaveMessage({ type: "success", text: "Stages saved successfully!" });
      setIsModified(false);

      // Clear the message after 4 seconds
      setTimeout(() => {
        setSaveMessage(null);
      }, 4000);
    } catch (error) {
      setSaveMessage({ type: "error", text: "Failed to save stages." });

      // Clear the message after 4 seconds
      setTimeout(() => {
        setSaveMessage(null);
      }, 4000);
    }
  };

  const DragHandle = SortableHandle(() => (
    <GripVertical className="w-4 h-4 text-gray-600 cursor-move" />
  ));

  const SortableItem = SortableElement(({ stage, index }) => (
    <tr className="border-b hover:bg-gray-50">
      <td className="py-2 px-4 flex items-center gap-2">
        <DragHandle />
        {stage.stage_sequence}
      </td>
      <td className="py-2 px-4">{stage.stage_name}</td>
      <td className="py-2 px-4">
        {stage.pronunciation_assessment_id ? "Pronunciation" : "Comprehension"}
      </td>
      <td className="py-2 px-4 text-right">
        <button
          className="text-red-600 hover:text-red-800 ml-4"
          onClick={() => openDeleteModal(stage)}
        >
          <TrashIcon className="h-5 w-5 inline" />
        </button>
      </td>
    </tr>
  ));

  const SortableList = SortableContainer(({ items }) => (
    <tbody>
      {items.map((stage, index) => (
        <SortableItem
          key={`item-${stage.stage_sequence}`}
          index={index}
          stage={stage}
        />
      ))}
    </tbody>
  ));

  return (
    <div className="container p-4">
      <div className="self-start mb-7 p-7 flex items-center">
        {/* <button
          type="button"
          className="text-white bg-blue-700 hover:bg-blue-800 p-2.5 rounded-full"
          onClick={() => setSelectedSection("StageList")}
        >
          <ArrowLeft className="w-5 h-5" />
        </button> */}
        <h2 className="ml-4 text-2xl font-semibold text-gray-800">
          Stage Edit
        </h2>
      </div>
      {error && <p className="text-red-500">{error}</p>}

      {/* Display success or error message */}
      {saveMessage && (
        <div
          className={`mt-4 p-4 rounded ${
            saveMessage.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {saveMessage.text}
        </div>
      )}

      <table
        className="min-w-full bg-white border border-gray-300"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#A0AEC0 #EDF2F7",
          userSelect: "none",
        }}
      >
        <thead className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
          <tr>
            <th className="py-2 px-4 text-left">#</th>
            <th className="py-2 px-4 text-left">Stage Title</th>
            <th className="py-2 px-4 text-left">Assessment Type</th>
            <th className="py-2 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <SortableList items={stages} onSortEnd={onSortEnd} useDragHandle />
      </table>

      <div className="flex justify-end mt-4">
        {isModified && (
          <button
            type="button"
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            onClick={handleSaveStages}
          >
            Save
          </button>
        )}
        <button
          type="button"
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 ml-2"
          onClick={openModal}
        >
          Add Stage
        </button>
      </div>

      {/* Add Stage Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-5 rounded-lg w-[300px] relative">
            <h2 className="text-lg font-semibold mb-4">Select Assessment</h2>

            {/* Close Button (X) */}
            <button
              className="absolute top-2 right-2 text-gray-600 hover:text-gray-800"
              onClick={closeModal}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {availableAssessments.length > 0 ? (
              <ul className="max-h-48 overflow-y-auto">
                {availableAssessments.map((assessment) => (
                  <li
                    key={
                      assessment.comp_assessment_id || assessment.assessment_id
                    }
                    className="py-2 cursor-pointer hover:bg-gray-100"
                    onClick={() => handleAddStage(assessment)}
                  >
                    {assessment.assessment_title} ({assessment.type})
                  </li>
                ))}
              </ul>
            ) : (
              <p>No available assessments to add.</p>
            )}

            {/* <button
        className="mt-4 bg-green-500 text-white px-4 py-2 rounded"
        onClick={() => {
          setIsModified(true);
          closeModal();
        }}
      >
        Save Stage
      </button> */}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-5 rounded-lg">
            <h2 className="text-lg font-semibold mb-4">Confirm Deletion</h2>
            <p>Are you sure you want to delete this stage?</p>
            <div className="flex justify-end mt-4">
              <button
                className="bg-gray-500 text-white px-4 py-2 rounded mr-2 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400"
                onClick={() => setIsDeleteModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400"
                onClick={confirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditStages;
