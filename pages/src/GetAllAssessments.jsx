import React, { useEffect, useState } from "react";
import api from "./api";

const GetAllAssessments = () => {
  const [assessments, setAssessments] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/assessments/")
      .then((response) => {
        setAssessments(response.data);
      })
      .catch((error) => {
        setError(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
  }, []);

  return (
    <div>
      {error ? (
        <p>{error}</p>
      ) : (
        <ul>
          {assessments.map((assessment) => (
            <li key={assessment.assessment_id} value={assessment.assessment_id}>
                Title: {assessment.assessment_title}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default GetAllAssessments;
