import React, { useEffect, useState } from "react";
import api from "./api";
import { History, Pen, Trash } from "lucide-react";

const ComprehensionAssessmentList = ({ setSelectedSection, setIds }) => {
  const [assessments, setAssessments] = useState([]);
  const [error, setErrorMessage] = useState(null);
  const [toggleAdd, setToggle] = useState();
  const [showModal, setShowModal] = useState(false);
  const [assessmentToDelete, setAssessmentToDelete] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(null); // Track which dropdown is open
  const [filterCategory, setFilterCategory] = useState("All");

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
    api
      .get("/assessments/comprehension/")
      .then((response) => {
        setAssessments(response.data);
      })
      .catch((error) => {
        setErrorMessage(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
  };

  const deleteAssessment = async (id) => {
    try {
      await api.put(`/assessments/comprehension/delete/${id}`);
      setShowModal(false);
      getList();
    } catch (error) {
      setErrorMessage(
        error.response
          ? error.response.data.detail
          : "An error occurred Make sure the assessment is removed from the stages list"
      );
    }
  };

  const editAssessment = (id) => {
    setSelectedSection("EditComprehensionAssessment");
    setIds(id);
  };

  const viewSubmissionHistory = (id) => {
    setSelectedSection("ComprehensionAssessmentSubmissionList");
    setIds(id);
  };

  const handleDeleteClick = (id) => {
    setAssessmentToDelete(id);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setAssessmentToDelete(null);
  };

  const toggleDropdown = (index) => {
    setDropdownOpen(dropdownOpen === index ? null : index); // Toggle dropdown
  };

  return (
    <div className="container p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Comprehension Test List</h2>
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
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            onClick={() => setSelectedSection("addComprehension")}
          >
            Add Test
          </button>
        </div>
      </div>
      <div>
        {error ? (
          <p>{error}</p>
        ) : (
          <table className="min-w-full mt-4 border border-gray-300">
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

            <tbody>
              {filteredAssessments.map((assessment, index) => (
                <tr key={assessment.comp_assessment_id}>
                  <td className="py-2 px-4 border-b">
                    {assessment.assessment_title}
                  </td>
                  <td className="py-2 px-4 border-b">
                    {assessment.assessment_type_name}
                  </td>
                  <td className="py-2 px-4 border-b text-right">
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() =>
                          viewSubmissionHistory(assessment.comp_assessment_id)
                        }
                        className="text-blue-500 hover:text-blue-700"
                        title="Submission History"
                      >
                        <History size={18} />
                      </button>

                      <button
                        onClick={() =>
                          editAssessment(assessment.comp_assessment_id)
                        }
                        className="text-green-500 hover:text-green-700"
                        title="Edit"
                      >
                        <Pen size={18} />
                      </button>

                      <button
                        onClick={() =>
                          handleDeleteClick(assessment.comp_assessment_id)
                        }
                        className="text-red-500 hover:text-red-700"
                        title="Delete"
                      >
                        <Trash size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal for Delete Confirmation */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-8 rounded shadow-lg w-1/3">
            <h3 className="text-lg font-semibold">
              Are you sure you want to delete this assessment? Make sure the
              assessment is removed from the stages list
            </h3>
            <div className="mt-4 flex justify-between">
              <button
                className="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600"
                onClick={() => deleteAssessment(assessmentToDelete)}
              >
                Yes, Delete
              </button>
              <button
                className="bg-gray-300 text-black py-2 px-4 rounded hover:bg-gray-400"
                onClick={handleCloseModal}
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

export default ComprehensionAssessmentList;
