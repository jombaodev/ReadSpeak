import React, { useEffect, useState } from "react";
import api from "./api";
import AddStudentForm from "./addStudentForm";
import moment from "moment/moment";
import { useNavigate } from "react-router-dom";
import { EyeIcon, ArrowLeftIcon } from "lucide-react";

const PronunciationAssessmentSubmissionList = ({ setSelectedSection, ids }) => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [error, setErrorMessage] = useState(null);
  const [toggleAdd, setToggle] = useState();

  useEffect(() => {
    getList();
  }, [toggleAdd]);

  const getList = async () => {
    api
      .get(`/submissions/${ids}`)
      .then((response) => {
        setAssessments(response.data);
        console.log(response.data);
      })
      .catch((error) => {
        setErrorMessage(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
    // console.log(assessments);
  };

  const handleComprehensionCardClick = (compAssessment) => {
    console.log(assessments);
    navigate("/PhonemeSubmissions", {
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
          onClick={() => setSelectedSection("PronunciationAssessmentList")}
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span className="sr-only">Go back</span>
        </button>
        <span className="ml-2 text-md font-bold text-gray-800"></span>
      </div>
      <h2 className="text-xl font-semibold">Submission History</h2>
      <div>
        {error ? (
          <p>{error}</p>
        ) : (
          <table className="min-w-full mt-4 border border-gray-300">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b text-center">Student</th>
                <th className="py-2 px-4 border-b text-center">Score</th>
                <th className="py-2 px-4 border-b text-center">Date taken</th>
                <th className="py-2 px-4 border-b text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((assessment) => (
                <tr key={assessment.student_id}>
                  <td className="py-2 px-4 border-b text-center">
                    {assessment.student_id}
                  </td>
                  <td className="py-2 px-4 border-b text-center">
                    {/* Progress Bar for Score */}
                    <div className="relative w-full bg-gray-200 rounded-full h-6">
                      <div
                        className="absolute top-0 left-0 h-6 rounded-full bg-yellow-500"
                        style={{ width: `${assessment.score}%` }}
                      ></div>
                      <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center text-black font-bold">
                        {assessment.score.toFixed(2)}%
                      </div>
                    </div>
                  </td>
                  <td className="py-2 px-4 border-b text-center">
                    {moment(assessment.date_taken).format(
                      "MMMM Do YYYY, h:mm a"
                    )}
                  </td>
                  <td className="py-2 px-4 border-b text-center">
                    <button
                      className="flex items-center justify-center w-full h-full"
                      onClick={() => handleComprehensionCardClick(assessment)}
                    >
                      <EyeIcon className="w-5 h-5 text-blue-600" />
                    </button>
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
    </div>
  );
};

export default PronunciationAssessmentSubmissionList;
