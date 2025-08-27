import React, { useState } from "react";
import AddTest from "./AddTest"; // Import the AddTest component

const Test = ({ tests, onEditTest }) => {
  const [isModalOpen, setIsModalOpen] = useState(false); // State for modal visibility
  const [testToDelete, setTestToDelete] = useState(null); // State to store the test to be deleted
  const [isAddingTest, setIsAddingTest] = useState(false); // State to toggle between list and AddTest form

  // Handle Delete Button Click
  const handleDeleteClick = (test) => {
    setTestToDelete(test); // Set the test to delete
    setIsModalOpen(true); // Open the modal
  };

  // Confirm Deletion
  const confirmDelete = () => {
    console.log(`Test titled "${testToDelete.title}" deleted.`); // Log the delete action (replace with actual delete logic)
    setIsModalOpen(false); // Close the modal
    setTestToDelete(null); // Clear the test to delete
  };

  // Cancel Deletion
  const cancelDelete = () => {
    setIsModalOpen(false); // Close the modal
    setTestToDelete(null); // Clear the test to delete
  };

  // Toggle between test list and AddTest form
  const handleAddTestClick = () => {
    setIsAddingTest(true); // Show the AddTest form
  };

  // Go back to the test list
  const handleCancelAddTest = () => {
    setIsAddingTest(false); // Hide the AddTest form and show the list again
  };

  return (
    <div>
      {!isAddingTest ? (
        <>
          <h1 className="text-2xl font-bold text-gray-900">Test Examinations</h1>
          <div className="mt-6 flex justify-between items-center">
            <button
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              onClick={handleAddTestClick}
            >
              Add Test
            </button>
          </div>
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead className="bg-gray-100">
                <tr>
                  <th className="py-2 px-3 text-left text-sm font-semibold text-gray-500">
                    Test ID
                  </th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-500">
                    Test Title
                  </th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-500">
                    Author
                  </th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-500">
                    Date
                  </th>
                  <th className="py-2 px-4 text-right text-sm font-semibold text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                {tests.map((test, index) => (
                  <tr key={index} className="border-b">
                    <td className="py-2 px-4">{index + 1}</td>
                    <td className="py-2 px-4">{test.title}</td>
                    <td className="py-2 px-4">{test.author}</td>
                    <td className="py-2 px-4">{test.date}</td>
                    <td className="py-2 px-4 text-right">
                      <button
                        className="text-blue-600 hover:underline mr-4"
                        onClick={() => onEditTest(test.title)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-red-600 hover:underline"
                        onClick={() => handleDeleteClick(test)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <AddTest onCancel={handleCancelAddTest} />
      )}

      {/* Modal for Delete Confirmation */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-1/3">
            <h3 className="text-lg font-bold mb-4">
              Are you sure you want to delete "{testToDelete?.title}"?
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

export default Test;
