import React, { useEffect, useState, useRef } from "react";
import api from "./api";
import AddStudentForm from "./addStudentForm";
import { useNavigate } from "react-router-dom";
import { Info } from "lucide-react"; // Import icon (use lucide-react for icons)
import useModal from "./useModal"; // Adjust the path if needed
import { Eye, Trash2 } from "lucide-react";

import { TrashIcon } from "@heroicons/react/solid";

const ClassList = ({ sectionId, setSectionId, toggleAdd, setToggle }) => {
  const [showInfo, setShowInfo] = useState(false);
  const [students, setStudents] = useState([]);
  const [error, setErrorMessage] = useState(null);
  const [sortCriteria, setSortCriteria] = useState("name");
  // const [toggleAdd, setToggle] = useState();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fileInputRef = useRef(null);
  const { isOpen, Modal, openModal, confirm, cancel } = useModal();

  const [isDeleteModalOpen, setDeleteIsModalOpen] = useState(false);
  // const openModal = () => setIsModalOpen(true);
  const closeModal = () => {
    setIsModalOpen(false);
  };
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null); // Track which dropdown is open

  const toggleDropdown = (index) => {
    setDropdownOpen(dropdownOpen === index ? null : index); // Toggle dropdown visibility
  };

  // Handle Sort Change
  const handleSortChange = (e) => {
    setSortCriteria(e.target.value);
  };

  useEffect(() => {
    api
      .get(`/user/students/${sectionId}`)
      .then((response) => {
        if (response.data && response.data.length > 0) {
          setStudents(response.data);
          setErrorMessage(""); // Clear any previous error message
        } else {
          setStudents([]); // Ensure students state is updated
          setErrorMessage("No students found for the selected section.");
        }
      })
      .catch((error) => {
        setErrorMessage(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
    setSectionId(sectionId);
    // console.log(students);
  }, [sectionId, toggleAdd]);

  const refreshStudents = () => {
    api
      .get(`/user/students/${sectionId}`)
      .then((response) => {
        if (response.data && response.data.length > 0) {
          setStudents(response.data);
          setErrorMessage(""); // Clear error
        } else {
          setStudents([]);
          setErrorMessage("No students found for the selected section.");
        }
      })
      .catch((error) => {
        setErrorMessage(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
  };

  const downloadClassTemplate = () => {
    api
      .get("/user/download_class_template", {
        responseType: "blob", // Ensures file is downloaded as a blob
      })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "class_template.xlsx"); // Set filename
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      })
      .catch((error) => {
        setErrorMessage(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
  };

  // const deleteStudent = async (student) => {
  //   if (!window.confirm("Are you sure you want to delete this student?")) {
  //     return;
  //   }
  //   console.log("Delete Student:", student.student_id);
  //   try {
  //     await api.put(`/user/delete/${student.student_id}`);
  //     refreshStudents(); // Fetch updated student list
  //     alert("Student deleted successfully!");
  //   } catch (error) {
  //     console.error("Error deleting student:", error);
  //     alert("Failed to delete student.");
  //   }
  //   console.log("Deleted Student:", student);
  // };

  const deleteStudent = async (student) => {
    try {
      await api.put(`/user/delete/${student.student_id}`);
      refreshStudents();

      // ✅ Show success modal instead of alert
      openModal(
        "Student Deleted",
        `${student.student_name} has been successfully deleted.`,
        null // No need for a confirmation button, just an "OK" button
      );
    } catch (error) {
      console.error("Error deleting student:", error);

      // ✅ Show error modal instead of alert
      openModal("Error", "Failed to delete student. Please try again.", null);
    }
  };

  const addStudent = () => {
    if (toggleAdd === "add") {
      setToggle("");
    } else {
      setToggle("add");
    }
  };

  const viewStudentAssessment = (student) => {
    console.log(student);
    navigate("/StudentAssessmentHistory", {
      state: {
        student: student,
      },
    });
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // const handleUpload = async () => {
  //   if (!file) {
  //     alert("Please select a file first.");
  //     return;
  //   }

  //   const formData = new FormData();
  //   formData.append("file", file);
  //   formData.append("section_id", sectionId); // Change this dynamically as needed
  //   console.log(sectionId);
  //   console.log(file);
  //   setLoading(true);

  //   try {
  //     const response = await api.post(
  //       `/user/upload/students/?section_id=${sectionId}`,
  //       formData,
  //       {
  //         headers: {
  //           "Content-Type": "multipart/form-data",
  //         },
  //         responseType: "blob", // Important for handling PDF response
  //       }
  //     );
  //     // Create a blob URL and trigger download
  //     const url = window.URL.createObjectURL(new Blob([response.data]));
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.setAttribute("download", "student_credentials.pdf");
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);
  //   } catch (error) {
  //     console.error("Error uploading file:", error);
  //     alert("Failed to upload file.");
  //   } finally {
  //     setLoading(false);
  //   }
  //   refreshStudents();
  // };

  const handleUpload = async () => {
    if (!file) {
      openModal("Error Uploading", "Please select a file first");
      return;
    }

    const confirmUpload = window.confirm(
      "Are you sure you want to upload this file?"
    );
    if (!confirmUpload) return; // cancel upload if not confirmed

    const formData = new FormData();
    formData.append("file", file);
    formData.append("section_id", sectionId);

    console.log(sectionId);
    console.log(file);
    setLoading(true);

    try {
      const response = await api.post(
        `/user/upload/students/?section_id=${sectionId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "student_credentials.pdf");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      alert("File uploaded successfully!");

      // Clear file input after upload
      if (fileInputRef.current) {
        fileInputRef.current.value = null;
      }
      setFile(null);
    } catch (error) {
      console.error("Upload error:", error);
      let message = "Error uploading file.";
      if (error.response) {
        // Try to parse and display the backend HTTPException message
        try {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const errorData = JSON.parse(reader.result);
              if (errorData.detail) {
                openModal("Error Uploading", errorData.detail);
                // alert(errorData.detail);
              } else {
                alert(message);
              }
            } catch {
              alert(message);
            }
          };
          reader.readAsText(error.response.data);
        } catch {
          alert(message);
        }
      } else {
        alert(message);
      }
    } finally {
      setLoading(false);
    }

    refreshStudents();
  };

  // Sort Students based on criteria
  const sortStudents = (students, criteria) => {
    return [...students].sort((a, b) => {
      if (criteria === "name") {
        return a.student_name.localeCompare(b.student_name);
      } else if (criteria === "gender") {
        return a.gender.localeCompare(b.gender);
      } else if (criteria === "level") {
        return a.level_name.localeCompare(b.level_name);
      }
      return 0;
    });
  };

  // Sort students before displaying them
  const sortedStudents = sortStudents(students, sortCriteria);

  //   const handleSubmit = async (e) => {
  //     e.preventDefault();

  //     try {
  //       const response = await api.post("/add/student/", {
  //         name: newStudent.username,
  //         password: newStudent.password,
  //         email: newStudent.email,
  //         role: "student",
  //       });

  //       alert(`Success! Assessment uploaded.`);
  //       setErrorMessage(""); // Clear previous errors

  //       //clear forms
  //       // setTitle("");
  //       // setValue("");
  //       // setPhonemeText("");
  //     } catch (error) {
  //       if (error.response) {
  //         // Log detailed error response for debugging
  //         console.error("Error Response:", error.response.data);

  //         // Extract error message from FastAPI's response
  //         const errorDetails = error.response.data.detail;
  //         if (Array.isArray(errorDetails)) {
  //           // For validation errors, concatenate messages
  //           const errorMessages = errorDetails
  //             .map((err) => `${err.loc.join(" -> ")}: ${err.msg}`)
  //             .join(", ");
  //           setErrorMessage(`Validation Error: ${errorMessages}`);
  //         } else {
  //           // For general errors
  //           setErrorMessage(`Error: ${errorDetails}`);
  //         }
  //       } else {
  //         // Unexpected error
  //         console.error("Unexpected Error:", error);
  //         setErrorMessage("An unexpected error occurred.");
  //       }
  //     }
  //   };

  return (
    <div className="container p-4 ">
      <h2 className="text-2xl font-semibold">Class List</h2>
      <div className="mt-6 flex justify-between items-center pb-3 border-b-2">
        {/* Sorting Dropdown */}
        <div className="flex items-center space-x-4 mr-5">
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
            <option value="level">Level</option>
          </select>
        </div>

        {/* Upload & Download Section */}
        <div className="flex flex-col md:flex-row items-center justify-center text-center space-x-3 p-6 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-white flex items-center mb-4 md:mb-0">
            Upload Student List:
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="ml-2 text-white hover:text-gray-200 transition-all"
            ></button>
          </h2>

          <div className="flex flex-col md:flex-row items-center space-x-3">
            {/* File Upload Input */}
            <input
              type="file"
              accept=".xlsx"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="mt-2 md:mt-0 bg-white text-black px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300 ease-in-out"
            />

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg mt-2 md:mt-0 hover:scale-105 transition-all duration-300"
              disabled={loading}
            >
              {loading ? "Uploading..." : "Upload"}
            </button>
          </div>

          {/* Download Template Button */}
          <button
            onClick={downloadClassTemplate}
            className="bg-gradient-to-r from-green-400 to-green-500 text-white px-6 py-3 rounded-lg mt-4 md:mt-0 hover:scale-105 transition-all duration-300 md:ml-4"
          >
            Download Template
          </button>
        </div>
      </div>

      <div>
        {error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <div className="custom-scroll overflow-auto max-h-[600px] relative mt-5">
            <style>
              {`
      /* Custom scrollbar styles */
      .custom-scroll::-webkit-scrollbar {
        width: 3px; /* Thin scrollbar */
        transition: opacity 0.3s; /* Smooth transition for visibility */
      }

      .custom-scroll::-webkit-scrollbar-thumb {
        background-color: #a0aec0; /* Scrollbar thumb color */
        border-radius: 3px; /* Rounded scrollbar */
      }

      .custom-scroll:hover::-webkit-scrollbar-thumb {
        background-color: #718096; /* Darker color when hovered */
      }

      .custom-scroll::-webkit-scrollbar-thumb:hover {
        background-color: #4a5568; /* Darker on thumb hover */
      }

      /* Hide scrollbar when idle */
      .custom-scroll::-webkit-scrollbar {
        opacity: 0;
      }

      .custom-scroll:hover::-webkit-scrollbar {
        opacity: 1;
      }

      /* Add scrollbar styles for other browsers */
      .custom-scroll {
        scrollbar-width: thin; /* For Firefox */
        scrollbar-color: #a0aec0 transparent;
      }

      .custom-scroll:hover {
        scrollbar-color: #718096 transparent;
      }
    `}
            </style>
            <table className="min-w-full bg-white border border-gray-300 custom-scroll">
              <thead className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
                <tr>
                  <th className="py-2 px-4 text-left text-sm font-semibold">
                    Student Name
                  </th>
                  <th className="py-2 px-4 text-left text-sm font-semibold">
                    Gender
                  </th>
                  <th className="py-2 px-4 text-left text-sm font-semibold">
                    Level
                  </th>
                  <th className="py-2 px-4 text-left text-sm font-semibold">
                    Progress
                  </th>
                  <th className="py-2 px-4 text-right text-sm font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedStudents.map((student, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-2 px-4">
                      <div>
                        <p className="font-medium">{student.student_name}</p>
                        <p className="text-sm text-gray-500">
                          {student.student_email}
                        </p>
                      </div>
                    </td>
                    <td className="py-2 px-4">{student.gender}</td>
                    <td className="py-2 px-4">{student.level_name}</td>
                    <td className="py-2 px-4">
                      {student.current_stage}/{student.total_stages}
                    </td>
                    <td className="py-2 px-4 text-right">
                      <div className="flex justify-end space-x-3">
                        {/* View Icon */}
                        <button
                          onClick={() => viewStudentAssessment(student)}
                          className="text-gray-600 hover:text-gray-800"
                          aria-label="View Student"
                        >
                          <Eye className="w-5 h-5" />
                        </button>

                        {/* Delete Icon */}
                        <button
                          onClick={() =>
                            openModal(
                              "Confirm Deletion",
                              `Are you sure you want to delete ${student.student_name}?`,
                              () => deleteStudent(student)
                            )
                          }
                          className="text-red-600 hover:text-red-800"
                          aria-label="Delete Student"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div>
        {/* {toggleAdd === "add" && (
          <AddStudentForm
            setToggle={setToggle}
            sectionId={sectionId}
          ></AddStudentForm>
        )} */}
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          className="bg-green-500 text-white mt-12 px-4 py-2 rounded hover:bg-green-600"
          // onClick={() => addStudent()}
          onClick={() => {
            console.log("Calling openModal for Add Student");
            openModal(
              "Add Student",
              <AddStudentForm
                closeModal={closeModal}
                sectionId={sectionId}
                refreshStudents={refreshStudents}
              />
            );
          }}
        >
          Add Student
        </button>
        {/* Modal logic */}
        {isModalOpen && (
          <div style={styles.overlay}>
            <div className="m-5" style={styles.modal}>
              <button
                onClick={closeModal}
                style={styles.closeButton}
                className="bg-white rounded-md p-2 inline-flex items-center justify-center text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
              >
                <span className="sr-only"></span>
                <svg
                  className="h-6 w-6"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
              <AddStudentForm
                closeModal={closeModal}
                sectionId={sectionId}
                refreshStudents={refreshStudents}
              />
            </div>
          </div>
        )}

        {/* Delete Modal logic */}
      </div>
      <Modal />
    </div>
  );
};

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modal: {
    backgroundColor: "white",
    padding: "20px",
    borderRadius: "5px",
    width: "400px",
    maxWidth: "100%",
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: "10px",
    right: "10px",
    backgroundColor: "transparent",
    border: "none",
    fontSize: "20px",
    cursor: "pointer",
  },
};

export default ClassList;
