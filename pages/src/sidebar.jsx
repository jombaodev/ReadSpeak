import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import AddStory from "./AddStory"; // Import the AddStory component
import AddComprehension from "./AddComprehension";
import "./index.css";
import ClassList from "./ClassList";
import PronunciationAssessmentList from "./PronunciationAssessmentList";
import ComprehensionAssessmentList from "./ComprehensionAssessmentList";
import ComprehensionAssessmentSubmissionList from "./ComprehensionAssessmentSubmissionList";
import PronunciationAssessmentSubmissionList from "./PronunciationAssessmentSubmissionList";
import EditPhonemeAssessment from "./EditPhonemeAssessment";
import EditComprehensionAssessment from "./EditComprehensionAssessment";
import AddSectionForm from "./AddSectionForm";
import api from "./api";

function Sidebar() {
  const [isMyClassOpen, setIsMyClassOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState(null);
  const [ids, setIds] = useState(null);
  const [sections, setSections] = useState([]);
  const [error, setErrorMessage] = useState("");
  const [sectionId, setSectionId] = useState(null);
  const [toggleAdd, setToggle] = useState();

  const toggleMyClass = () => {
    setIsMyClassOpen(!isMyClassOpen);
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleSectionChange = (sectionId) => {
    setSelectedSection(sectionId);
  };

  const handleSectionChangeForSection = (sectionId, classId) => {
    setSelectedSection("");
    setToggle("");
    setSectionId(classId);
    setSelectedSection(sectionId);
  };

  useEffect(() => {
    api
      .get(`/user/sections/`)
      .then((response) => {
        setSections(response.data);
      })
      .catch((error) => {
        setErrorMessage(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
  }, []);

  // const handleAddStory = () => {
  //   setSelectedSection("addStory");
  // };

  return (
    <div>
      <nav className="fixed top-0 z-50 w-full bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="px-3 py-3 lg:px-5 lg:pl-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center justify-start rtl:justify-end">
              <button
                data-drawer-target="logo-sidebar"
                data-drawer-toggle="logo-sidebar"
                aria-controls="logo-sidebar"
                type="button"
                className="inline-flex items-center p-2 text-sm text-gray-500 rounded-lg sm:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600"
              >
                <span className="sr-only">Open sidebar</span>
                <svg
                  className="w-6 h-6"
                  aria-hidden="true"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    clipRule="evenodd"
                    fillRule="evenodd"
                    d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z"
                  ></path>
                </svg>
              </button>
              <Link
                to="/app"
                className="flex ms-2 items-center hover:text-gray-300"
              >
                <img
                  src="/logo-white.png"
                  alt="Logo"
                  className="h-10 w-auto md:h-12 mr-2 object-contain"
                />
              </Link>
            </div>
            <div className="flex items-center">
              <div className="flex items-center ms-3">
                <div>
                  <button
                    type="button"
                    className="flex text-sm bg-gray-800 rounded-full focus:ring-4 focus:ring-gray-300 dark:focus:ring-gray-600"
                    aria-expanded="false"
                    onClick={toggleDropdown} // Added toggle for the dropdown
                  >
                    <span className="sr-only">Open user menu</span>
                    <img
                      className="w-8 h-8 rounded-full"
                      src="https://flowbite.com/docs/images/people/profile-picture-5.jpg"
                      alt="user photo"
                    />
                  </button>
                </div>

                {/* Dropdown */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-60 mr-5 z-50 w-48 text-base list-none bg-white divide-y divide-gray-100 rounded shadow-lg dark:bg-gray-700 dark:divide-gray-600">
                    <div className="px-4 py-3" role="none">
                      <p
                        className="text-sm text-gray-900 dark:text-white"
                        role="none"
                      >
                        Teacher Joan
                      </p>
                      <p
                        className="text-sm font-medium text-gray-900 truncate dark:text-gray-300"
                        role="none"
                      >
                        teacher.joan@deped.edu.ph
                      </p>
                    </div>
                    <ul className="py-1" role="none">
                      <li>
                        <a
                          href="/app"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white"
                          role="menuitem"
                        >
                          Dashboard
                        </a>
                      </li>
                      <li>
                        <a
                          href="#"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white"
                          role="menuitem"
                        >
                          Settings
                        </a>
                      </li>
                      <li>
                        <a
                          href="/sign-in"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white"
                          role="menuitem"
                        >
                          Sign out
                        </a>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar */}
      <aside
        id="logo-sidebar"
        className="fixed top-0 left-0 z-40 w-64 h-screen pt-20 transition-transform -translate-x-full bg-white border-r border-gray-200 sm:translate-x-0 dark:bg-gray-800 dark:border-gray-700"
        aria-label="Sidebar"
      >
        <div className="h-full px-3 pb-4 overflow-y-auto bg-white dark:bg-gray-800">
          <ul className="space-y-2 font-medium">
            {/* Dashboard Item */}
            <li>
              <a
                href="/app"
                className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group"
              >
                <svg
                  className="w-5 h-5 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 22 21"
                >
                  <path d="M16.975 11H10V4.025a1 1 0 0 0-1.066-.998 8.5 8.5 0 1 0 9.039 9.039.999.999 0 0 0-1-1.066h.002Z" />
                  <path d="M12.5 0c-.157 0-.311.01-.565.027A1 1 0 0 0 11 1.02V10h8.975a1 1 0 0 0 1-.935c.013-.188.028-.374.028-.565A8.51 8.51 0 0 0 12.5 0Z" />
                </svg>
                <span className="ms-3">Dashboard</span>
              </a>
            </li>

            {/* My Class Dropdown */}
            <li>
              <button
                className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group w-full text-left"
                type="button"
                onClick={toggleMyClass}
              >
                <span className="ms-3">My Class</span>
                <div className="flex items-center ml-auto">
                  <svg
                    className={`w-4 h-4 ml-3 transition-transform ${
                      isMyClassOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 10 6"
                  >
                    <path
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M1 1l4 4 4-4"
                    />
                  </svg>
                </div>
              </button>

              <ul
                className={`py-2 space-y-2 ${isMyClassOpen ? "" : "hidden"}`}
                aria-labelledby="dropdownMyClassButton"
              >
                {sections.map((section) => (
                  <li>
                    <button
                      className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group w-full text-left"
                      onClick={() =>
                        handleSectionChangeForSection(
                          "ClassList",
                          section.section_id
                        )
                      }
                    >
                      {section.section_name}
                    </button>
                  </li>
                ))}

                <li>
                  <button
                    className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group w-full text-left"
                    onClick={() => handleSectionChange("AddSection")}
                  >
                    Add Section
                  </button>
                </li>
              </ul>
            </li>
            <li>
              <div
                onClick={() =>
                  handleSectionChange("PronunciationAssessmentList")
                }
                className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group"
              >
                <svg
                  className="w-5 h-5 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 22 21"
                >
                  <path d="M16.975 11H10V4.025a1 1 0 0 0-1.066-.998 8.5 8.5 0 1 0 9.039 9.039.999.999 0 0 0-1-1.066h.002Z" />
                  <path d="M12.5 0c-.157 0-.311.01-.565.027A1 1 0 0 0 11 1.02V10h8.975a1 1 0 0 0 1-.935c.013-.188.028-.374.028-.565A8.51 8.51 0 0 0 12.5 0Z" />
                </svg>
                <span className="ms-3">Story List</span>
              </div>
            </li>
            <li>
              <div
                onClick={() =>
                  handleSectionChange("ComprehensionAssessmentList")
                }
                className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group"
              >
                <svg
                  className="w-5 h-5 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 22 21"
                >
                  <path d="M16.975 11H10V4.025a1 1 0 0 0-1.066-.998 8.5 8.5 0 1 0 9.039 9.039.999.999 0 0 0-1-1.066h.002Z" />
                  <path d="M12.5 0c-.157 0-.311.01-.565.027A1 1 0 0 0 11 1.02V10h8.975a1 1 0 0 0 1-.935c.013-.188.028-.374.028-.565A8.51 8.51 0 0 0 12.5 0Z" />
                </svg>
                <span className="ms-3">Comprehension List</span>
              </div>
            </li>
            <li>
              <div
                onClick={() => handleSectionChange("addStory")}
                className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group"
              >
                <svg
                  className="w-5 h-5 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 22 21"
                >
                  <path d="M16.975 11H10V4.025a1 1 0 0 0-1.066-.998 8.5 8.5 0 1 0 9.039 9.039.999.999 0 0 0-1-1.066h.002Z" />
                  <path d="M12.5 0c-.157 0-.311.01-.565.027A1 1 0 0 0 11 1.02V10h8.975a1 1 0 0 0 1-.935c.013-.188.028-.374.028-.565A8.51 8.51 0 0 0 12.5 0Z" />
                </svg>
                <span className="ms-3">Add Story</span>
              </div>
            </li>

            <li>
              <div
                onClick={() => handleSectionChange("addComprehension")}
                className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group"
              >
                <svg
                  className="w-5 h-5 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 22 21"
                >
                  <path d="M16.975 11H10V4.025a1 1 0 0 0-1.066-.998 8.5 8.5 0 1 0 9.039 9.039.999.999 0 0 0-1-1.066h.002Z" />
                  <path d="M12.5 0c-.157 0-.311.01-.565.027A1 1 0 0 0 11 1.02V10h8.975a1 1 0 0 0 1-.935c.013-.188.028-.374.028-.565A8.51 8.51 0 0 0 12.5 0Z" />
                </svg>
                <span className="ms-3">Add Test</span>
              </div>
            </li>
          </ul>
        </div>
      </aside>

      {/* Render Selected Section */}
      <div className="flex-grow mt-20 ml-64 p-6 flex justify-center items-center">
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
        {selectedSection === "addStory" && <AddStory />}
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
      </div>
    </div>
  );
}

export default Sidebar;
