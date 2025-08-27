import { React, useEffect, useState } from "react";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ChevronDown } from "lucide-react";
import { Line, Bar } from "react-chartjs-2";
import api from "./api";
import { saveAs } from "file-saver";
import GenderPieChart from "./GenderPieChart";
import StudentCountChart from "./StudentCountChart";
import StudentAverageTable from "./StudentAverageTable";
import {
  Chart as ChartJS,
  BarElement,
  LineElement,
  PointElement,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  CategoryScale,
} from "chart.js";

// Register the required components
ChartJS.register(
  BarElement,
  LineElement,
  PointElement,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  CategoryScale
);

const Analytics = () => {
  const [sections, setSections] = useState([]);
  const [students, setStudents] = useState([]);
  const [levels, setLevels] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [averageScores, setAverageScores] = useState([]);
  const [scoreTrends, setScoreTrends] = useState({
    pronunciation: [],
    comprehension: [],
  });
  const [studentId, setStudentId] = useState([]);
  const [studentAverageScores, setStudentAverageScores] = useState({
    pronunciation: null,
    comprehension: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  //get Average scores per level
  useEffect(() => {
    const fetchAllAverageScores = async () => {
      try {
        setLoading(true);
        const promises = [1, 2, 3, 4].map((level) =>
          api.get(`/stats/average_score_by_level/${level}`)
        );
        const results = await Promise.all(promises);
        const allScores = results.map((result, index) => ({
          level: index + 1,
          averageScore: result.data,
        }));
        setAverageScores(allScores);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAllAverageScores();
  }, []); // Add empty dependency array to prevent infinite re-renders

  const downloadExcelReport = async () => {
    try {
      const response = await api.get("/stats/download", {
        responseType: "blob", // Ensure response is treated as a file
      });
      const blob = new Blob([response.data], {
        type: "application/zip",
      });
      saveAs(blob, "ReadSpeak_Report.zip");
    } catch (error) {
      console.error("Error downloading Excel file:", error);
    }
  };

  //Fetch Sections and Levels
  useEffect(() => {
    const fetchData = async () => {
      try {
        const sectionsResponse = await api.get(`user/sections/`);
        setSections(sectionsResponse.data);
        const levelsResponse = await api.get(
          `/assessments/comprehension/type/`
        );
        setLevels(levelsResponse.data);

        setLoading(false);
      } catch (error) {
        setLoading(false);
        if (error.response) {
          setError(error.response.data.detail || "An error has occurred");
        } else {
          setError("An error occurred while fetching data.");
        }
      }
    };
    fetchData();
  }, []);

  //fetch list of students
  useEffect(() => {
    api
      .get(`/user/students/${selectedSection}`)
      .then((response) => {
        if (response.data && response.data.length > 0) {
          setStudents(response.data);
          setError(""); // Clear any previous error message
        } else {
          setStudents([]); // Ensure students state is updated
          setError("No students found for the selected section.");
        }
      })
      .catch((error) => {
        setError(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
    // setSelectedSection(selectedSection);
  }, [selectedSection]);

  //Get Average Score of Individual Student
  useEffect(() => {
    const fetchStudentScores = async () => {
      try {
        setLoading(true);
        // Fetch both scores in parallel
        const [pronunciationResponse, comprehensionResponse] =
          await Promise.all([
            api.get(`/stats/average_pronunciation_score/${studentId}`),
            api.get(`/stats/average_comprehension_score/${studentId}`),
          ]);
        setStudentAverageScores({
          pronunciation: pronunciationResponse.data.average_pronunciation_score,
          comprehension: comprehensionResponse.data.average_comprehension_score,
        });
      } catch (err) {
        console.error("Error fetching student scores:", err);
        setError(err.response?.data?.detail || err.message);
      } finally {
        setLoading(false);
      }
    };
    if (studentId) {
      fetchStudentScores();
    }
  }, [studentId]);

  //Score Trends
  useEffect(() => {
    const fetchScoreTrends = async () => {
      try {
        setLoading(true);
        setScoreTrends({ pronunciation: [], comprehension: [] }); // Reset

        // Fetch all levels
        const promises = [1, 2, 3, 4].map((level) =>
          api.get(`/stats/level/${level}/score_trends`)
        );

        const results = await Promise.all(promises);

        let allPronunciationScores = [];
        let allComprehensionScores = [];

        results.forEach((result, index) => {
          const level = index + 1;
          const levelData = result.data;

          const pronunciationWithLevel = levelData.pronunciation_scores
            .filter(
              (item) => !selectedSection || item.section_id == selectedSection
            )
            .map((item) => ({
              ...item,
              level,
            }));

          const comprehensionWithLevel = levelData.comprehension_scores
            .filter(
              (item) => !selectedSection || item.section_id == selectedSection
            )
            .map((item) => ({
              ...item,
              level,
            }));

          allPronunciationScores.push(...pronunciationWithLevel);
          allComprehensionScores.push(...comprehensionWithLevel);
        });

        setScoreTrends({
          pronunciation: allPronunciationScores,
          comprehension: allComprehensionScores,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchScoreTrends();
  }, [selectedSection]);

  const configAverageScore = {
    //Average Score Bar Chart
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Average Score by Level",
      },
    },
  };

  const labels = [
    "Emerging Reader",
    "Developing Reader",
    "Transitioning Reader",
    "Reading at Grade Level",
  ];

  const data = {
    labels,
    datasets: [
      {
        label: "Reading Fluency",
        data: Array.isArray(averageScores)
          ? averageScores.map(
              (score) => score.averageScore?.pronunciation_average || 0
            )
          : [],
        backgroundColor: "rgba(255, 99, 132, 0.5)",
      },
      {
        label: "Comprehension",
        data: Array.isArray(averageScores)
          ? averageScores.map(
              (score) => score.averageScore?.comprehension_average || 0
            )
          : [],
        backgroundColor: "rgba(53, 162, 235, 0.5)",
      },
    ],
  };

  // Process data for Score Trends Chart
  // const processTrendsChartData = () => {
  //   // Get all unique dates from both datasets
  //   const allDates = [
  //     ...new Set([
  //       ...scoreTrends.pronunciation.map((item) => item.date),
  //       ...scoreTrends.comprehension.map((item) => item.date),
  //     ]),
  //   ].sort();

  //   // Create datasets for each level
  //   const levelColors = {
  //     1: {
  //       pronunciation: "rgba(255, 99, 132, 1)",
  //       comprehension: "rgba(255, 99, 132, 0.5)",
  //     },
  //     2: {
  //       pronunciation: "rgba(54, 162, 235, 1)",
  //       comprehension: "rgba(54, 162, 235, 0.5)",
  //     },
  //     3: {
  //       pronunciation: "rgba(255, 206, 86, 1)",
  //       comprehension: "rgba(255, 206, 86, 0.5)",
  //     },
  //     4: {
  //       pronunciation: "rgba(75, 192, 192, 1)",
  //       comprehension: "rgba(75, 192, 192, 0.5)",
  //     },
  //   };

  //   const datasets = [];

  //   for (let level = 1; level <= 4; level++) {
  //     datasets.push({
  //       label: `Level ${level} - Reading Fluency`,
  //       data: allDates.map((date) => {
  //         const match = scoreTrends.pronunciation.find(
  //           (item) => item.date === date && item.level === level
  //         );
  //         return match ? match.score : null;
  //       }),
  //       borderColor: levelColors[level].pronunciation,
  //       backgroundColor: "transparent",
  //       tension: 0.1,
  //     });
  //   }

  //   for (let level = 1; level <= 4; level++) {
  //     datasets.push({
  //       label: `Level ${level} - Comprehension`,
  //       data: allDates.map((date) => {
  //         const match = scoreTrends.comprehension.find(
  //           (item) => item.date === date && item.level === level
  //         );
  //         return match ? match.score : null;
  //       }),
  //       borderColor: levelColors[level].comprehension,
  //       backgroundColor: "transparent",
  //       borderDash: [5, 5], // Dashed line for comprehension scores
  //       tension: 0.1,
  //     });
  //   }

  //   return {
  //     labels: allDates.map((date) => new Date(date).toLocaleDateString()),
  //     datasets,
  //   };
  // };

  const processTrendsChartData = () => {
    // Get all unique dates from both datasets
    const allDates = [
      ...new Set([
        ...scoreTrends.pronunciation.map((item) => item.date),
        ...scoreTrends.comprehension.map((item) => item.date),
      ]),
    ].sort();

    // Define colors per level
    const levelColors = {
      1: {
        pronunciation: "rgba(255, 99, 132, 1)",
        comprehension: "rgba(255, 99, 132, 0.5)",
      },
      2: {
        pronunciation: "rgba(54, 162, 235, 1)",
        comprehension: "rgba(54, 162, 235, 0.5)",
      },
      3: {
        pronunciation: "rgba(255, 206, 86, 1)",
        comprehension: "rgba(255, 206, 86, 0.5)",
      },
      4: {
        pronunciation: "rgba(75, 192, 192, 1)",
        comprehension: "rgba(75, 192, 192, 0.5)",
      },
    };

    // Get all levels that are present in the data
    const levelsWithData = new Set([
      ...scoreTrends.pronunciation.map((item) => item.level),
      ...scoreTrends.comprehension.map((item) => item.level),
    ]);

    const datasets = [];

    levelsWithData.forEach((level) => {
      // Pronunciation
      datasets.push({
        label: `Level ${level} - Reading Fluency`,
        data: allDates.map((date) => {
          const match = scoreTrends.pronunciation.find(
            (item) => item.date === date && item.level === level
          );
          return match ? match.score : null;
        }),
        borderColor: levelColors[level]?.pronunciation || "gray",
        backgroundColor: "transparent",
        tension: 0.1,
      });

      // Comprehension
      datasets.push({
        label: `Level ${level} - Comprehension`,
        data: allDates.map((date) => {
          const match = scoreTrends.comprehension.find(
            (item) => item.date === date && item.level === level
          );
          return match ? match.score : null;
        }),
        borderColor: levelColors[level]?.comprehension || "lightgray",
        backgroundColor: "transparent",
        borderDash: [5, 5],
        tension: 0.1,
      });
    });

    return {
      labels: allDates.map((date) => new Date(date).toLocaleDateString()),
      datasets,
    };
  };

  const configScoreTrend = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Score Trends by Level",
      },
      tooltip: {
        callbacks: {
          title: function (tooltipItems) {
            return tooltipItems[0].label;
          },
        },
      },
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        title: {
          display: true,
          text: "Score",
        },
      },
      x: {
        title: {
          display: true,
          text: "Date",
        },
      },
    },
  };

  const scoreTrendsData = processTrendsChartData();

  return (
    <div className="container p-4">
      <div className="flex mb-5">
        <h2 className="text-2xl font-semibold grow">Analytics</h2>
        <button
          onClick={downloadExcelReport}
          className="p-2 bg-blue-500 text-white rounded-md"
        >
          Download Report
        </button>
      </div>
      <hr className="mb-5" />
      <StudentAverageTable />

      <div className="gap-4 mb-5">
        <div
          className="flex flex-col lg:flex-row justify-center gap-12 border rounded p-2"
          style={{ height: "400px" }}
        >
          <GenderPieChart />
          <Bar data={data} options={configAverageScore} />
        </div>
      </div>

      {/* Responsive Student Count Chart & Line Chart */}
      <div className="flex flex-col lg:flex-row gap-4 my-5">
        <div
          className="w-full lg:w-1/2 border rounded p-2"
          style={{ height: "400px" }}
        >
          <StudentCountChart />
        </div>
        <div
          className="w-full lg:w-1/2 border rounded p-2"
          style={{ height: "400px" }}
        >
          <div className="mb-4">
            <label className="font-medium">Filter by Section:</label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value || null)}
            >
              <option value="">All Sections</option>
              {sections.map((section) => (
                <option key={section.section_id} value={section.section_id}>
                  {section.section_name}
                </option>
              ))}
            </select>
          </div>

          <Line options={configScoreTrend} data={scoreTrendsData} />
        </div>
      </div>
    </div>
  );
};

export default Analytics;
