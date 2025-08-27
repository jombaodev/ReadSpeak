import React, { useEffect, useState } from "react";
import api from "./api";
import { History, Pen, Trash } from "lucide-react";

const PronunciationAssessmentList = ({ setSelectedSection, setIds }) => {
  const [assessments, setAssessments] = useState([]);
  const [error, setErrorMessage] = useState(null);
  const [toggleAdd, setToggle] = useState();
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [filterCategory, setFilterCategory] = useState("All");
  const [dropdownOpen, setDropdownOpen] = useState(null); // Track which dropdown is open

  const [filteredAssessments, setFilteredAssessments] = useState(assessments);

  useEffect(() => {
    if (filterCategory === "All") {
      setFilteredAssessments(assessments);
    } else {
      setFilteredAssessments(
        assessments.filter(
          (assessment) => assessment.assessment_type_name === filterCategory
        )
      );
    }
  }, [filterCategory, assessments]);

  useEffect(() => {
    getList();
  }, [toggleAdd]);

  const getList = async () => {
    try {
      let url = "/assessments/";
      if (filterCategory !== "All") {
        url = `/assessments/?category=${encodeURIComponent(filterCategory)}`;
      }
      console.log("Fetching:", url); // Debugging

      const response = await api.get(url);
      setAssessments(response.data);
    } catch (error) {
      setErrorMessage(
        error.response ? error.response.data.detail : "An error occurred"
      );
    }
  };

  const confirmDelete = (id) => {
    setDeleteId(id);
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      await api.put(`/assessments/delete/${deleteId}`);
      setShowModal(false);
      getList();
    } catch (error) {
      setErrorMessage(
        error.response
          ? error.response.data.detail
          : "An error occurred. Make sure the assessment is removed from the stages list"
      );
    }
  };

  const viewSubmissionHistory = (id) => {
    setSelectedSection("PronunciationAssessmentSubmissionList");
    setIds(id);
  };

  const editAssessment = (id) => {
    setSelectedSection("EditPhonemeAssessment");
    setIds(id);
  };

  const toggleDropdown = (index) => {
    setDropdownOpen(dropdownOpen === index ? null : index); // Toggle dropdown
  };

  return (
    <div className="container p-6">
      {/* Title and Add Story Button */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Reading List</h2>
        <div className="flex space-x-4 items-center">
          {/* Filter Dropdown */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-white text-gray-700 px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="All">All</option>
            <option value="Emerging Reader">Emerging Reader</option>
            <option value="Developing Reader">Developing Reader</option>
            <option value="Transitioning Reader">Transitioning Reader</option>
            <option value="Reading At Grade Level">
              Reading At Grade Level
            </option>
          </select>
          <button
            className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-md hover:scale-105 transition-all duration-300"
            onClick={() => setSelectedSection("TextEditor")}
          >
            Add Story
          </button>
        </div>
      </div>

      <div>
        {error ? (
          <p>{error}</p>
        ) : (
          <table className="min-w-full bg-white rounded-lg shadow-md">
            <thead className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
              <tr>
                <th className="py-3 px-6 text-left text-sm font-semibold">
                  Assessment Title
                </th>
                <th className="py-3 px-6 text-left text-sm font-semibold">
                  Category
                </th>
                <th className="py-3 px-6 text-right text-sm font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {filteredAssessments.length > 0 ? (
                filteredAssessments.map((assessment, index) => (
                  <tr
                    key={index}
                    className="border-b hover:bg-gray-50 transition duration-200"
                  >
                    <td className="py-3 px-6">{assessment.assessment_title}</td>
                    <td className="py-3 px-6">
                      {assessment.assessment_type_name}
                    </td>
                    <td className="py-3 px-6 text-right">
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() =>
                            viewSubmissionHistory(assessment.assessment_id)
                          }
                          className="text-blue-500 hover:text-blue-700"
                          title="Submission History"
                        >
                          <History size={18} />
                        </button>

                        <button
                          onClick={() =>
                            editAssessment(assessment.assessment_id)
                          }
                          className="text-green-500 hover:text-green-700"
                          title="Edit"
                        >
                          <Pen size={18} />
                        </button>

                        <button
                          onClick={() =>
                            confirmDelete(assessment.assessment_id)
                          }
                          className="text-red-500 hover:text-red-700"
                          title="Delete"
                        >
                          <Trash size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="py-4 px-6 text-gray-500" colSpan="3">
                    No assessments available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal for Delete Confirmation */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-20">
          <div className="bg-white p-8 rounded-lg shadow-xl w-96">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">
              Are you sure you want to delete this assessment?
            </h3>
            <div className="flex justify-end space-x-4">
              <button
                className="bg-red-500 text-white px-6 py-3 rounded-md hover:bg-red-600 transition-all"
                onClick={handleDelete}
              >
                Delete
              </button>
              <button
                className="bg-gray-300 text-gray-700 px-6 py-3 rounded-md hover:bg-gray-400 transition-all"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PronunciationAssessmentList;
