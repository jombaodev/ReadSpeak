import React, { useState } from "react";
import api from "./api";

const AddSectionForm = ({ setSelectedSection }) => {
  const [newSectionName, setNewSectionName] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post("/user/add/section/", {
        section_name: newSectionName,
      });
      setSelectedSection("");
    } catch (error) {
      if (error.response) {
        alert(
          error.response.data.detail || "Error registering. Please try again."
        );
      } else if (error.request) {
        alert("No response from server. Please check your server.");
      } else {
        alert("Error:", error.message);
      }
      console.error("There was an error!", error);
    }
  };
  return (
    <div>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Name:</label>
          <input
            type="text"
            value={newSectionName}
            onChange={(e) => setNewSectionName(e.target.value)}
            required
          />
        </div>
        <button type="submit">Submit</button>
      </form>
    </div>
  );
};

export default AddSectionForm;
