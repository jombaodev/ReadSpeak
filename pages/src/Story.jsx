import React, { useState } from "react";
import AddStory from "./AddStory"; // Import the AddStory component

const Story = ({ stories, onEditStory }) => {
  const [isModalOpen, setIsModalOpen] = useState(false); // State for modal visibility
  const [storyToDelete, setStoryToDelete] = useState(null); // State to store the story to be deleted
  const [isAddingStory, setIsAddingStory] = useState(false); // State to toggle between list and AddStory form

  // Handle Delete Button Click
  const handleDeleteClick = (story) => {
    setStoryToDelete(story); // Set the story to delete
    setIsModalOpen(true); // Open the modal
  };

  // Confirm Deletion
  const confirmDelete = () => {
    console.log(`Story titled "${storyToDelete.title}" deleted.`); // Log the delete action (replace with actual delete logic)
    setIsModalOpen(false); // Close the modal
    setStoryToDelete(null); // Clear the story to delete
  };

  // Cancel Deletion
  const cancelDelete = () => {
    setIsModalOpen(false); // Close the modal
    setStoryToDelete(null); // Clear the story to delete
  };

  // Toggle between story list and AddStory form
  const handleAddStoryClick = () => {
    setIsAddingStory(true); // Show the AddStory form
  };

  // Go back to the story list
  const handleCancelAddStory = () => {
    setIsAddingStory(false); // Hide the AddStory form and show the list again
  };

  return (
    <div>
      {!isAddingStory ? (
        <>
          <h1 className="text-2xl font-bold text-gray-900">Stories</h1>
          <div className="mt-6 flex justify-between items-center">
            <button
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              onClick={handleAddStoryClick}
            >
              Add Story
            </button>
          </div>
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead className="bg-gray-100">
                <tr>
                  <th className="py-2 px-3 text-left text-sm font-semibold text-gray-500">
                    Story ID
                  </th>
                  <th className="py-2 px-4 text-left text-sm font-semibold text-gray-500">
                    Story Title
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
                {stories.map((story, index) => (
                  <tr key={index} className="border-b">
                    <td className="py-2 px-4">{index + 1}</td>
                    <td className="py-2 px-4">{story.title}</td>
                    <td className="py-2 px-4">{story.author}</td>
                    <td className="py-2 px-4">{story.date}</td>
                    <td className="py-2 px-4 text-right">
                      <button
                        className="text-blue-600 hover:underline mr-4"
                        onClick={() => onEditStory(story.title)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-red-600 hover:underline"
                        onClick={() => handleDeleteClick(story)}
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
        <AddStory onCancel={handleCancelAddStory} />
      )}

      {/* Modal for Delete Confirmation */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-1/3">
            <h3 className="text-lg font-bold mb-4">
              Are you sure you want to delete "{storyToDelete?.title}"?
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

export default Story;
