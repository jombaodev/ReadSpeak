import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import AddStudentForm from "./addStudentForm";
import ClassList from "./ClassList";
import TextEditor from "./AddStory";
import StudentProfile from "./StudentProfile";
import Story from "./Story";
import EditStory from "./EditStory";
import AddTest from "./AddTest";
import Test from "./Test";
import EditTest from "./EditTest";
import { students, stories } from "./DummyData";
import PronunciationAssessmentList from "./PronunciationAssessmentList";
import ComprehensionAssessmentList from "./ComprehensionAssessmentList";
import ComprehensionAssessmentSubmissionList from "./ComprehensionAssessmentSubmissionList";
import PronunciationAssessmentSubmissionList from "./PronunciationAssessmentSubmissionList";
import EditPhonemeAssessment from "./EditPhonemeAssessment";
import EditComprehensionAssessment from "./EditComprehensionAssessment";
import AddSectionForm from "./AddSectionForm";
import AddStory from "./AddStory"; // Import the AddStory component
import AddComprehension from "./AddComprehension";
import EditStages from "./EditStages";
import api from "./api";
import Analytics from "./Analytics";

import {
  Home,
  BarChart3,
  ListChecks,
  BookOpen,
  FileText,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Menu,
  Trash,
  Plus,
} from "lucide-react";

import {
  HomeIcon,
  LogoutIcon,
  BookOpenIcon,
  PresentationChartBarIcon,
  PresentationChartLineIcon,
  ClipboardListIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  MenuAlt3Icon,
  PlusIcon,
  TrashIcon, // Make sure this is imported
} from "@heroicons/react/outline";
import StageList from "./StageList";
import { useAuth } from "./AuthContext";

const TeacherDashboard = ({
  students,
  classes = [],
  onAddClass,
  onAddStudent,
  onViewStudent,
}) => {
  const [ids, setIds] = useState(null);
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLevelDropdownOpen, setIsLevelDropdownOpen] = useState(false);
  const [isAnalyticsDropdownOpen, setIsAnalyticsDropdownOpen] = useState(false);
  const [activeView, setActiveView] = useState("ClassList");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedStoryTitle, setSelectedStoryTitle] = useState("");
  const [selectedTestTitle, setSelectedTestTitle] = useState("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false); // Add this line
  const { student, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isMyClassOpen, setIsMyClassOpen] = useState(false);
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [toggleAdd, setToggle] = useState();
  const [sectionId, setSectionId] = useState(null);
  const [levels, setLevels] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [sortCriteria, setSortCriteria] = useState("name");
  const [selectedClass, setSelectedClass] = useState(
    classes.length > 0 ? classes[0] : ""
  ); // Safely default to an empty string
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: "",
    class: "",
    gender: "",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteConfirmModalOpen, setIsDeleteConfirmModalOpen] =
    useState(false); // Modal state
  const [sectionToDelete, setSectionToDelete] = useState(null); // Store the section to be deleted

  const toggleMyClass = () => {
    setIsMyClassOpen(!isMyClassOpen);
  };

  // Detect screen width and collapse sidebar on small screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarCollapsed(true); // Collapse sidebar on small screens
      } else {
        setIsSidebarCollapsed(false); // Expand sidebar on larger screens
      }
    };

    // Initial check
    handleResize();

    // Add resize event listener
    window.addEventListener("resize", handleResize);

    // Cleanup event listener on unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const handleEditTest = (title) => {
    setSelectedTestTitle(title);
    setActiveView("editTest");
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const toggleLevelDropdown = () => {
    setIsLevelDropdownOpen(!isLevelDropdownOpen);
  };

  const toggleAnalytics = () => {
    setIsAnalyticsDropdownOpen(!isAnalyticsDropdownOpen);
  };

  const handleEditStory = (title) => {
    setSelectedStoryTitle(title);
    setActiveView("editStory");
  };

  const handleSectionChange = (sectionId) => {
    setSelectedSection(sectionId);
  };

  const handleDeleteClick = (section) => {
    setSelectedSection(section);
    setIsModalOpen(true);
    console.log(section);
  };

  // const handleConfirmDelete = () => {
  //   console.log(`${selectedSection} deleted`);
  //   setIsModalOpen(false);
  // };

  // const handleCancelDelete = () => {
  //   setIsModalOpen(false);
  // };

  // const handleSectionChangeForSection = (sectionId, classId) => {
  //   setActiveView("class");
  //   setSelectedSection("");
  //   setToggle("");
  //   setSectionId(classId);
  //   setSelectedSection(sectionId);
  // };

  const handleSectionChangeForSection = (sectionId, classId) => {
    setActiveView("class");
    setSelectedSection("");
    setToggle("");
    setSectionId(classId);
    setSelectedSection(sectionId);
  };

  const handleSectionChangeForAnalytics = (sectionId, classId) => {
    setActiveView("class");
    setSelectedSection("");
    setToggle("");
    setSectionId(classId);
    setSelectedSection(sectionId);
  };

  const handleSectionChangeForLevel = (levelId) => {
    setActiveView("class");
    setSelectedSection("");
    setToggle("");
    setSelectedLevel(levelId);
    setSelectedSection("StageList");
  };

  // Add new class
  const handleAddClass = (e) => {
    e.preventDefault();
    if (newClassName.trim() !== "") {
      handleSubmitAddClass(e); // Call the parent method to add a new class
      setNewClassName(""); // Clear the input
      setIsClassModalOpen(false); // Close the modal
    }
  };

  const handleSubmitAddClass = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post("/user/add/section", {
        section_name: newClassName,
      });
      // setSelectedSection("");
      if (response.status === 200) {
        // Assuming 201 is the success status code
        // Fetch updated sections from the database
        const updatedSections = await api.get("/user/sections/"); // Replace with your endpoint
        setSections(updatedSections.data);

        // Reset modal state
        setNewClassName("");
        setIsClassModalOpen(false);
      }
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

  // useEffect(() => {
  //   api
  //     .get(`/user/sections/`)
  //     .then((response) => {
  //       setSections(response.data);
  //     })
  //     .catch((error) => {
  //       setError(
  //         error.response ? error.response.data.detail : "An error occurred"
  //       );
  //     });
  // }, []);

  // useEffect(() => {
  //   const fetchLevels = async () => {
  //     try {
  //       const response = await api.get(`/assessments/comprehension/type/`);
  //       setLevels(response.data);
  //     } catch (err) {
  //       if (err.response && err.response.status === 404) {
  //         setError("Levels not found");
  //       } else {
  //         setError("An error occurred while fetching Levels");
  //       }
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchLevels();
  // }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const sectionsResponse = await api.get(`/user/sections/`);
        setSections(sectionsResponse.data);

        const levelsResponse = await api.get(
          `/assessments/comprehension/type/`
        );
        setLevels(levelsResponse.data);

        setLoading(false);
      } catch (err) {
        setLoading(false);
        if (err.response) {
          setError(err.response.data.detail || "An error occurred");
        } else {
          setError("An error occurred while fetching data.");
        }
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <p>Loading...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  const handleLogout = () => {
    logout(); // Call logout from AuthContext
    navigate("/sign-in"); // Navigate to sign-in after logout
  };

  // Function to open the delete confirmation modal
  const openDeleteConfirmModal = (section) => {
    setSectionToDelete(section);
    setIsDeleteConfirmModalOpen(true);
  };

  // Function to handle the actual deletion after confirmation
  const deleteSection = async () => {
    try {
      await api.put(`/user/delete/section/${sectionToDelete.section_id}`);

      const updatedSections = await api.get("/user/sections/"); // Replace with your endpoint
      setSections(updatedSections.data);

      console.log(`Section with ID: ${sectionToDelete.section_id} deleted`);
      setSelectedSection(null);
      setIsModalOpen(false);
    } catch (error) {
      console.error(
        "Error deleting section:",
        error.response?.data?.detail || error.message
      );
      alert(error.response?.data?.detail || "Failed to delete section");
    }
  };

  // Close the modal
  const closeDeleteConfirmModal = () => {
    setIsDeleteConfirmModalOpen(false);
    setSectionToDelete(null);
  };

  const handleConfirmDelete = (section) => {
    console.log("Selected Section:", selectedSection);
    if (selectedSection) {
      console.log(selectedSection.section_id);
      deleteSection(section);
    }
  };

  const handleCancelDelete = () => {
    setIsModalOpen(false);
    setSelectedSection(null); // Clear selected section on cancel as well.
  };

  return (
    <div className="flex min-h-screen">
      <div
        className={`${
          isSidebarCollapsed ? "w-20" : "w-64"
        } bg-white p-4 border border-gray-300 rounded-lg my-6 ml-6 min-h-screen flex flex-col justify-between transition-all duration-300`}
      >
        <aside>
          {/* Sidebar Header */}
          <div className="flex items-center justify-between">
            {!isSidebarCollapsed && (
              <div className="flex items-center space-x-4">
                <img
                  src="/avatars/Avatar03.svg"
                  alt="Scott Pilgrim"
                  className="h-12 w-12 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm text-gray-600">
                    Welcome! {student.role}
                  </p>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {student.name}
                  </h2>
                </div>
              </div>
            )}
            <button
              onClick={toggleSidebar}
              className="text-gray-600 hover:text-gray-900 focus:outline-none"
            >
              <Menu className="h-6 w-6 mx-2" />
            </button>
          </div>

          <nav className="mt-8">
            <ul>
              <li className="mb-5 font-bold">
                <a
                  href="/app"
                  className="flex items-center text-gray-900 hover:text-purple-700 hover:bg-[#9C84FF]/[33%] hover:border-l-4 border-[#7B36CE]/[33%] p-2 rounded"
                >
                  <Home className="h-5 w-5 mr-2" />
                  {!isSidebarCollapsed && "Homepage"}
                </a>
              </li>

              <li className="mb-5 font-bold">
                <div className="group inline-block w-full">
                  <button
                    onClick={() => {
                      setIsSidebarCollapsed(false);
                      setIsDropdownOpen(!isDropdownOpen);
                      setActiveView("class");
                      if (!isDropdownOpen) {
                        toggleMyClass();
                      }
                    }}
                    className="flex items-center justify-between text-gray-900 hover:text-purple-700 hover:bg-[#9C84FF]/[33%] hover:border-l-4 border-[#7B36CE]/[33%] p-2 rounded w-full text-left"
                  >
                    <div className="flex items-center">
                      <ListChecks className="h-5 w-5 mr-2" />
                      {!isSidebarCollapsed && "Sections"}
                    </div>
                    {!isSidebarCollapsed &&
                      (isDropdownOpen ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      ))}
                  </button>
                  {!isSidebarCollapsed && isDropdownOpen && (
                    <div className="mt-2 space-y-2 ml-6 z-10">
                      <ul className="py-2 space-y-2 overflow-y-auto max-h-96 no-scrollbar">
                        {sections.map((section) => (
                          <li key={section.section_id}>
                            <button
                              className="flex justify-between items-center p-2 text-gray-900 rounded-lg hover:bg-[#9C84FF]/[33%] hover:border-l-4 border-[#7B36CE]/[33%] group w-full text-left"
                              onClick={() =>
                                handleSectionChangeForSection(
                                  "ClassList",
                                  section.section_id
                                )
                              }
                            >
                              {section.section_name}
                              <button
                                className="p-2 text-gray-400 hover:text-red-600"
                                onClick={() => openDeleteConfirmModal(section)} // Open modal
                              >
                                <TrashIcon className="h-5 w-5" />
                              </button>
                            </button>
                          </li>
                        ))}
                        <li>
                          <button
                            className="flex items-center p-2 text-green-600 rounded-lg hover:bg-gray-100 group w-full text-left"
                            onClick={() => setIsClassModalOpen(true)}
                          >
                            <Plus className="h-5 w-5 mr-3 text-green-600" />
                            Add Section
                          </button>
                        </li>
                      </ul>
                    </div>
                  )}

                  {/* Delete Confirmation Modal */}
                  {isDeleteConfirmModalOpen && (
                    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
                      <div className="bg-white p-5 rounded-lg w-[300px] relative">
                        {/* Close Button (X) */}
                        <button
                          className="absolute top-2 right-2 text-gray-600 hover:text-gray-800"
                          onClick={closeDeleteConfirmModal}
                        >
                          <span className="pr-2 text-xl">×</span>
                        </button>

                        <h2 className="text-lg font-semibold mb-4">
                          Confirm Deletion
                        </h2>
                        <p>Are you sure you want to delete this section?</p>
                        <div className="flex justify-end mt-4">
                          <button
                            className="bg-gray-500 text-white px-4 py-2 rounded mr-2 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400"
                            onClick={closeDeleteConfirmModal}
                          >
                            Cancel
                          </button>
                          <button
                            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400"
                            onClick={() => {
                              deleteSection(); // Delete the section
                              closeDeleteConfirmModal(); // Close the modal after delete
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </li>

              <li className="mb-5 font-bold">
                <button
                  onClick={() =>
                    handleSectionChange("PronunciationAssessmentList")
                  }
                  className="flex items-center text-gray-900 hover:text-purple-700 hover:bg-[#9C84FF]/[33%] hover:border-l-4 border-[#7B36CE]/[33%] p-2 rounded w-full text-left"
                >
                  <BookOpen className="h-5 w-5 mr-2" />
                  {!isSidebarCollapsed && "Pronunciation"}
                </button>
              </li>

              <li className="mb-5 font-bold">
                <button
                  onClick={() =>
                    handleSectionChange("ComprehensionAssessmentList")
                  }
                  className="flex items-center text-gray-900 hover:text-purple-700 hover:bg-[#9C84FF]/[33%] hover:border-l-4 border-[#7B36CE]/[33%] p-2 rounded w-full text-left"
                >
                  <FileText className="h-5 w-5 mr-2" />
                  {!isSidebarCollapsed && "Comprehension"}
                </button>
              </li>

              <li className="mb-5 font-bold">
                <div className="group inline-block w-full">
                  <button
                    onClick={() => {
                      setIsSidebarCollapsed(false);
                      setIsLevelDropdownOpen(true);
                      setActiveView("class");
                      toggleLevelDropdown();
                    }}
                    className="flex items-center justify-between text-gray-900 hover:text-purple-700 hover:bg-[#9C84FF]/[33%] hover:border-l-4 border-[#7B36CE]/[33%] p-2 w-full text-left rounded"
                  >
                    <div className="flex items-center">
                      <GraduationCap className="h-5 w-5 mr-2" />
                      {!isSidebarCollapsed && "Reading Level"}
                    </div>
                    {!isSidebarCollapsed &&
                      (isLevelDropdownOpen ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      ))}
                  </button>
                  {!isSidebarCollapsed && isLevelDropdownOpen && (
                    <div className="mt-2 space-y-2 ml-6">
                      <ul className="py-2 space-y-2 overflow-y-auto max-h-96 no-scrollbar">
                        {levels.map((level) => (
                          <li key={level.type_name}>
                            <button
                              className="flex justify-between items-center p-2 text-gray-900 rounded-lg hover:bg-[#9C84FF]/[33%] hover:border-l-4 border-[#7B36CE]/[33%] group w-full text-left"
                              onClick={() =>
                                handleSectionChangeForLevel(level.type_id)
                              }
                            >
                              {level.type_name}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </li>

              <li className="mb-5 font-bold">
                <button
                  onClick={() => handleSectionChange("AnalyticsView")}
                  className="flex items-center text-gray-900 hover:text-purple-700 hover:bg-[#9C84FF]/[33%] hover:border-l-4 border-[#7B36CE]/[33%] p-2 rounded w-full text-left"
                >
                  <BarChart3 className="h-5 w-5 mr-2" />
                  {!isSidebarCollapsed && "Analytics"}
                </button>
              </li>
            </ul>
          </nav>
        </aside>

        <div>
          <hr className="my-6 border-gray-200" />
          <button
            onClick={handleLogout}
            className="text-red-600 w-full text-left flex items-center hover:text-red-700 font-bold my-3 mx-3"
          >
            <LogoutIcon className="h-5 w-5 mr-2" />
            {!isSidebarCollapsed && "Signout"}
          </button>
        </div>
      </div>

      <main className="flex-1 bg-white p-6 border border-[#dad6d6] rounded-[20px] my-6 mx-6">
        {selectedSection === "AddSection" && (
          <AddSectionForm setSelectedSection={setSelectedSection} />
        )}
        {selectedSection === "ClassList" && (
          <ClassList
            sectionId={sectionId}
            setSectionId={setSectionId}
            toggleAdd={toggleAdd}
            setToggle={setToggle}
          />
        )}
        {selectedSection === "Analytics" && (
          <Analytics
            sectionId={sectionId}
            setSectionId={setSectionId}
            toggleAdd={toggleAdd}
            setToggle={setToggle}
          />
        )}
        {selectedSection === "StageList" && (
          <StageList
            selectedLevel={selectedLevel}
            setSelectedLevel={setSelectedLevel}
            toggleAdd={toggleAdd}
            setToggle={setToggle}
            setSelectedSection={setSelectedSection}
            setIds={setIds}
          />
        )}
        {selectedSection === "EditStages" && (
          <EditStages
            selectedLevel={selectedLevel}
            setSelectedLevel={setSelectedLevel}
            setSelectedSection={setSelectedSection}
            ids={ids}
          />
        )}
        {selectedSection === "StudentProfile" && (
          <StudentProfile
            setSelectedSection={setSelectedSection}
            studentId={ids} // Pass any necessary props like student ID
          />
        )}
        {selectedSection === "addStory" && <AddStory />}
        {selectedSection === "TextEditor" && (
          <TextEditor setSelectedSection={setSelectedSection} />
        )}
        {selectedSection === "addComprehension" && <AddComprehension />}
        {selectedSection === "PronunciationAssessmentList" && (
          <PronunciationAssessmentList
            setSelectedSection={setSelectedSection}
            setIds={setIds}
          />
        )}
        {selectedSection === "ComprehensionAssessmentList" && (
          <ComprehensionAssessmentList
            setSelectedSection={setSelectedSection}
            setIds={setIds}
          />
        )}
        {selectedSection === "ComprehensionAssessmentSubmissionList" && (
          <ComprehensionAssessmentSubmissionList
            setSelectedSection={setSelectedSection}
            ids={ids}
          />
        )}
        {selectedSection === "PronunciationAssessmentSubmissionList" && (
          <PronunciationAssessmentSubmissionList
            setSelectedSection={setSelectedSection}
            ids={ids}
          />
        )}
        {selectedSection === "EditPhonemeAssessment" && (
          <EditPhonemeAssessment
            setSelectedSection={setSelectedSection}
            ids={ids}
          />
        )}
        {selectedSection === "EditComprehensionAssessment" && (
          <EditComprehensionAssessment
            setSelectedSection={setSelectedSection}
            ids={ids}
          />
        )}

        {/* Default to AnalyticsView if no section is selected */}
        {(!selectedSection || selectedSection === "AnalyticsView") && (
          <Analytics />
        )}
      </main>

      {/* <main className="flex-1 bg-white p-6 border border-[#dad6d6] rounded-[20px] my-6 mx-6">
        {activeView === "class" ? (
          <>
          {console.log(sectionId)};
          <ClassList
            sectionId={sectionId}
            setSectionId={setSectionId}
            toggleAdd={toggleAdd}
            setToggle={setToggle}
          />
          </>
        ) : activeView === "studentProfile" ? (
          <StudentProfile
            student={selectedStudent}
            onBack={() => setActiveView("class")}
            onCancel={() => setActiveView("class")}
          />
        ) : activeView === "stories" ? (
          <Story stories={stories} onEditStory={handleEditStory} />
        ) : activeView === "editStory" ? (
          <EditStory
            storyTitle={selectedStoryTitle}
            onBack={() => setActiveView("stories")}
          />
        ) : activeView === "test" ? (
          <Test tests={stories} onEditTest={handleEditTest} />
        ) : activeView === "editTest" ? (
          <EditTest
            testTitle={selectedTestTitle}
            onBack={() => setActiveView("test")}
          />
        ) : activeView === "addTest" ? (
          <AddTest onBack={() => setActiveView("test")} />
        ) : (
          <TextEditor />
        )}
      </main> */}

      {/* Modal for Adding a Class */}
      {isClassModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-1/3 relative">
            {/* Close Button (X) */}
            <button
              className="absolute top-2 right-2 text-gray-600 hover:text-gray-800"
              onClick={() => setIsClassModalOpen(false)}
            >
              <span className="text-2xl p-5">×</span>
            </button>

            <h3 className="text-lg font-bold mb-4">Add New Class</h3>
            <input
              type="text"
              placeholder="Class Name"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              className="border border-gray-300 rounded w-full px-4 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleAddClass}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Add
              </button>
              <button
                onClick={() => setIsClassModalOpen(false)}
                className="bg-gray-800 text-gray-200 px-4 py-2 rounded hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && selectedSection && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-1/3">
            <h3 className="text-lg font-bold mb-4">Delete Confirmation</h3>
            <p className="text-gray-700 mb-4">
              Are you sure you want to delete the class{" "}
              {selectedSection.section_name}
              <span className="font-semibold text-red-600">
                {selectedSection.section_name}
              </span>
              ?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={(e) => {
                  e.stopPropagation(); // Prevents the section click event from triggering
                  handleConfirmDelete();
                }}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Delete
              </button>
              <button
                onClick={handleCancelDelete}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300"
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

export default TeacherDashboard;
