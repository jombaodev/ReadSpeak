import React, { useState, useEffect } from "react";

const Class = ({ students, currentClass, onViewStudent }) => {
  const [sortCriteria, setSortCriteria] = useState("name");
  const [isModalOpen, setIsModalOpen] = useState(false); // State for modal visibility
  const [studentToDelete, setStudentToDelete] = useState(null); // State to store the student to be deleted

  // Handle Sort Change
  const handleSortChange = (e) => {
    setSortCriteria(e.target.value);
  };

  // Sort Students based on criteria
  const sortStudents = (students, criteria) => {
    return [...students].sort((a, b) => {
      if (criteria === "name") {
        return a.name.localeCompare(b.name);
      } else if (criteria === "gender") {
        return a.gender.localeCompare(b.gender);
      }
      return 0;
    });
  };

  // Confirm Deletion
  const confirmDelete = () => {
    console.log(`Student named "${studentToDelete.name}" deleted.`); // You can replace this with the actual deletion logic
    setIsModalOpen(false); // Close the modal
    setStudentToDelete(null); // Clear the student to delete
  };

  // Cancel Deletion
  const cancelDelete = () => {
    setIsModalOpen(false); // Close the modal
    setStudentToDelete(null); // Clear the student to delete
  };

  // Sort students before displaying them
  const sortedStudents = sortStudents(students, sortCriteria);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Class {currentClass}</h1>
      <div className="mt-6 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <label htmlFor="sortCriteria" className="text-sm text-gray-700">
            Sort by:
          </label>
          <select
            id="sortCriteria"
            value={sortCriteria}
            onChange={handleSortChange}
            className="border border-gray-300 rounded px-8 py-1 text-sm"
          >
            <option value="name">Name</option>
            <option value="gender">Gender</option>
          </select>
        </div>
      </div>

      {/* Scrollable container for students with a fixed header */}
      <div className="mt-6">
        <div
          className="overflow-y-auto max-h-[700px] pr-4 w-full"
          style={{
            scrollbarWidth: "none", /* Firefox */
            msOverflowStyle: "none", /* Internet Explorer */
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
          <table className="min-w-full bg-white">
            <thead className="bg-gray-100 sticky top-0 z-10">
              <tr>
                <th className="py-2 px-4 text-left text-sm font-semibold text-gray-500">
                  Student Name
                </th>
                <th className="py-2 px-4 text-left text-sm font-semibold text-gray-500">
                  Gender
                </th>
                <th className="py-2 px-4 text-right text-sm font-semibold text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {sortedStudents.map((student, index) => (
                <tr key={index} className="border-b">
                  <td className="py-2 px-4">
                    <div className="flex items-center space-x-4">
                      <img
                        src={student.image}
                        alt={student.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div>
                        <p>{student.name}</p>
                        <p className="text-sm text-gray-600">{student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-2 px-4">{student.gender}</td>
                  <td className="py-2 px-4 text-right">
                    <button
                      className="text-blue-600 hover:underline mr-4"
                      onClick={() => onViewStudent(student)}
                    >
                      View
                    </button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => {
                        setStudentToDelete(student); // Set the student to be deleted
                        setIsModalOpen(true); // Open the modal
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Delete Confirmation */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-1/3">
            <h3 className="text-lg font-bold mb-4">
              Are you sure you want to delete this student "{studentToDelete?.name}"?
            </h3>
            <div className="flex justify-end space-x-4">
              <button
                onClick={confirmDelete}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                I'm Sure
              </button>
              <button
                onClick={cancelDelete}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300"
              >
                Nevermind
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Class;
