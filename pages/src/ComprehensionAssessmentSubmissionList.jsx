import React, { useEffect, useState } from "react";
import api from "./api";
import AddStudentForm from "./addStudentForm";
import moment from "moment/moment";
import { useNavigate } from "react-router-dom";

const ComprehensionAssessmentSubmissionList = ({ setSelectedSection, ids }) => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [error, setErrorMessage] = useState(null);
  const [toggleAdd, setToggle] = useState();

  useEffect(() => {
    getList();
  }, [toggleAdd]);

  const getList = async () => {
    api
      .get(`/submissions/comprehension/${ids}`)
      .then((response) => {
        setAssessments(response.data);
      })
      .catch((error) => {
        setErrorMessage(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
    // console.log(assessments);
  };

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

  //   const deleteAssessment = async (id) => {
  //     try {
  //       await api.put(`/assessments/comprehension/delete/${id}/`);
  //       getList();
  //       console.log(assessments);
  //     } catch (error) {
  //       setErrorMessage(
  //         error.response ? error.response.data.detail : "An error occurred"
  //       );
  //     }
  //   };

  const handleComprehensionCardClick = (compAssessment) => {
    navigate("/ComprehensionSubmissions", {
      state: {
        assessment_id: compAssessment.assessment_id,
        sub_id: compAssessment.history_id,
      },
    });
  };

  return (
    <div className="container p-4 ">
      {/* Back Button */}
      <div className="self-start mb-7 p-7 flex items-center">
        <button
          type="button"
          className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
          onClick={() => setSelectedSection("ComprehensionAssessmentList")}
        >
          <svg
            className="w-4 h-4"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 14 10"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 5H1m0 0L5 1m-4 4L5 9"
            />
          </svg>
          <span className="sr-only">Go back</span>
        </button>
        <span className="ml-2 text-md font-bold text-gray-800">
        </span>
      </div>
      <h2 className="text-xl font-semibold">Submission History</h2>
      <div>
        {error ? (
          <p>{error}</p>
        ) : (
          <table className="min-w-full mt-4 border border-gray-300">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b text-left">Student</th>
                {/* <th className="py-2 px-4 border-b">Category</th> */}
                <th className="py-2 px-4 border-b text-left">Score</th>
                <th className="py-2 px-4 border-b text-left">Date taken</th>
                <th className="py-2 px-4 border-b text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((assessments) => (
                <tr>
                  <td className="py-2 px-4 border-b">
                    {assessments.student_id}
                  </td>
                  <td className="py-2 px-4 border-b">{assessments.score}%</td>
                  <td className="py-2 px-4 border-b">
                    {moment(assessments.date_taken).format(
                      "MMMM Do YYYY, h:mm:ss a"
                    )}
                  </td>
                  <td className="py-2 px-4 border-b text-right">
                    <button
                      className="text-blue-500"
                      onClick={() => handleComprehensionCardClick(assessments)}
                    >
                      View
                    </button>
                    {/* <button
                      className="text-red-500"
                      //   onClick={() =>
                      //     deleteAssessment(assessments.comp_assessment_id)
                      //   }
                    >
                      Delete
                    </button> */}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div>
        {toggleAdd === "add" && (
          <AddStudentForm setToggle={setToggle}></AddStudentForm>
        )}
      </div>
      {/* <div className="flex justify-end">
        <button
          type="button"
          className="bg-green-500 text-white mt-12 px-4 py-2 rounded hover:bg-green-600"
          // onClick={() => addStudent()}
        >
          Add Student
        </button>
      </div> */}
    </div>
  );
};

export default ComprehensionAssessmentSubmissionList;
