import React, { useState, useEffect } from "react";
import api from "./api";

const StudentAverageTable = () => {
  const [sections, setSections] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentScores, setStudentScores] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch sections and students in parallel
      const [sectionsResponse, studentsResponse] = await Promise.all([
        api.get(`/user/sections/`),
        api.get(`/user/students/`), // Fetch all students
      ]);

      setSections(sectionsResponse.data);
      setStudents(studentsResponse.data);

      // Fetch all student scores in parallel
      const scoreRequests = studentsResponse.data.map(async (student) => {
        try {
          const [pronunciationResponse, comprehensionResponse] =
            await Promise.all([
              api.get(`/stats/average_pronunciation_score/${student.student_id}`),
              api.get(`/stats/average_comprehension_score/${student.student_id}`),
            ]);

          return {
            student_id: student.student_id,
            pronunciation: pronunciationResponse.data.average_pronunciation_score,
            comprehension: comprehensionResponse.data.average_comprehension_score,
          };
        } catch {
          return {
            student_id: student.student_id,
            pronunciation: "N/A",
            comprehension: "N/A",
          };
        }
      });

      const scoresData = await Promise.all(scoreRequests);

      // Convert to an object for quick lookups
      const scoresMap = scoresData.reduce((acc, score) => {
        acc[score.student_id] = score;
        return acc;
      }, {});

      setStudentScores(scoresMap);
    } catch (error) {
      setError(error.response?.data?.detail || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="w-full">
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {/* Responsive Scrollable Table */}
      <div className="overflow-x-auto max-h-[350px] border border-gray-300 rounded-lg shadow-md">
        <table className="w-full border-collapse">
          <thead className="bg-blue-500 text-white sticky top-0 z-10">
            <tr>
              <th className="border border-blue-400 px-4 py-2">Section</th>
              <th className="border border-blue-400 px-4 py-2">Student</th>
              <th className="border border-blue-400 px-4 py-2">Pronunciation</th>
              <th className="border border-blue-400 px-4 py-2">Comprehension</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sections.map((section) => {
              const sectionStudents = students.filter(
                (student) => student.section_id === section.section_id
              );

              return sectionStudents.length > 0 ? (
                sectionStudents.map((student, index) => (
                  <tr key={student.student_id} className="hover:bg-yellow-100">
                    {index === 0 && (
                      <td
                        rowSpan={sectionStudents.length}
                        className="border border-gray-300 px-4 py-2 font-bold bg-gray-100"
                      >
                        {section.section_name}
                      </td>
                    )}
                    <td className="border border-gray-300 px-4 py-2">
                      {student.student_name} - {student.level_name}
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      {studentScores[student.student_id]?.pronunciation || "N/A"}
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      {studentScores[student.student_id]?.comprehension || "N/A"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr key={section.section_id} className="hover:bg-yellow-100">
                  <td className="border border-gray-300 px-4 py-2 font-bold bg-gray-100">
                    {section.section_name}
                  </td>
                  <td colSpan="3" className="border border-gray-300 px-4 py-2 text-center">
                    No students in this section
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentAverageTable;
