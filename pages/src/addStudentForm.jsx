import React, { useState, useEffect } from "react";
import api from "./api";
import { Eye, EyeOff } from "lucide-react";

const AddStudentForm = ({ closeModal, sectionId, refreshStudents }) => {
  const [newStudentFirstName, setNewStudentFirstName] = useState("");
  const [newStudentLastName, setNewStudentLastName] = useState("");
  const [newStudentLRN, setNewStudentLRN] = useState("");
  const [newStudentPassword, setNewStudentPassword] = useState("");
  const [newStudentGender, setStudentGender] = useState("");
  const [newStudentLevel, setStudentLevel] = useState("");
  const [types, setTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [notification, setNotification] = useState("");

  useEffect(() => {
    getType();
  }, []);

  // useEffect(() => {
  //   // Auto-update email when username changes
  //   setNewStudentEmail(
  //     newStudentUsername ? `${newStudentUsername}@readspeak.com` : ""
  //   );
  // }, [newStudentUsername]);

  const getType = async () => {
    try {
      const response = await api.get(`/assessments/phoneme/type/`);
      setTypes(response.data);
    } catch (error) {
      setErrorMessage(
        error.response ? error.response.data.detail : "An error occurred"
      );
    }
  };

  const validateForm = () => {
    if (
      !newStudentFirstName ||
      !newStudentLastName ||
      !newStudentLRN ||
      !newStudentPassword ||
      !newStudentGender ||
      !selectedType
    ) {
      setErrorMessage("All fields are required!");
      return false;
    }
    const lrnRegex = /^\d{12}$/;
    if (!lrnRegex.test(newStudentLRN)) {
      setErrorMessage("LRN must be exactly 12 numeric digits.");
      return false;
    }
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/;
    if (!passwordRegex.test(newStudentPassword)) {
      setErrorMessage(
        "Password must be 8–16 characters long, with at least one uppercase letter, one lowercase letter, one number, and one special character."
      );
      return false;
    }
    setErrorMessage("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      await api.post("/user/add/student/", {
        username: `${newStudentFirstName} ${newStudentLastName}`,
        email: newStudentLRN,
        password: newStudentPassword,
        section: sectionId,
        gender: newStudentGender,
        level: selectedType,
      });

      setNotification(
        `Student ${newStudentFirstName} ${newStudentLastName} successfully added!`
      );

      setTimeout(() => {
        setNotification("");
      }, 5000); // Hide notification after 3 secs

      refreshStudents(); // refresh table

      // Clear Form
      setNewStudentFirstName("");
      setNewStudentLastName("");
      setNewStudentLRN("");
      setNewStudentPassword("");
      setStudentGender("");
      setSelectedType(null);
    } catch (error) {
      setErrorMessage(
        error.response ? error.response.data.detail : "An error occurred"
      );
    }
  };

  return (
    <div>
      {notification && (
        <div className="mb-3 p-2 text-green-700 bg-green-200 rounded">
          {notification}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-white mb-1">
            First Name:
          </label>
          <input
            type="text"
            value={newStudentFirstName}
            onChange={(e) => setNewStudentFirstName(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-white mb-1">
            Last Name:
          </label>
          <input
            type="text"
            value={newStudentLastName}
            onChange={(e) => setNewStudentLastName(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-white mb-1">
            LRN:
          </label>
          <input
            type="text"
            value={newStudentLRN}
            onChange={(e) => /^\d*$/.test(e.target.value) && setNewStudentLRN(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-1">
            Password:
          </label>
          <div className="relative">
            <input
              type={passwordVisible ? "text" : "password"}
              value={newStudentPassword}
              onChange={(e) => setNewStudentPassword(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700"
            />
            <button
              type="button"
              onClick={() => setPasswordVisible(!passwordVisible)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600"
            >
              {passwordVisible ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-1">
            Gender:
          </label>
          <select
            value={newStudentGender}
            onChange={(e) => setStudentGender(e.target.value)}
            className="w-full border border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-700"
          >
            <option value="" disabled hidden>
              Choose here
            </option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-1">
            Level:
          </label>
          <select
            value={selectedType || ""}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700"
          >
            <option value="" disabled hidden>
              Choose here
            </option>
            {types.map((type) => (
              <option key={type.type_id} value={type.type_id}>
                {type.type_name}
              </option>
            ))}
          </select>
        </div>

        {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}

        <button
          type="submit"
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg"
        >
          Add Student
        </button>
      </form>
    </div>
  );
};

export default AddStudentForm;
