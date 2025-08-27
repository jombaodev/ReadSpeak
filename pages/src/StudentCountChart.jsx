import React, { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import api from "./api";

const StudentCountChart = () => {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get("/stats/student_count/level_section_gender");
        setChartData(formatChartData(response.data));
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatChartData = (data) => {
    const labels = data.map((item) => item.section_name);

    // Extract counts for each reading level
    const levelCounts = {
      4: data.map(
        (item) =>
          item.level_data
            .find((level) => level.level_id === 4)
            ?.gender_counts.reduce((sum, gender) => sum + gender.count, 0) || 0
      ),
      3: data.map(
        (item) =>
          item.level_data
            .find((level) => level.level_id === 3)
            ?.gender_counts.reduce((sum, gender) => sum + gender.count, 0) || 0
      ),
      2: data.map(
        (item) =>
          item.level_data
            .find((level) => level.level_id === 2)
            ?.gender_counts.reduce((sum, gender) => sum + gender.count, 0) || 0
      ),
      1: data.map(
        (item) =>
          item.level_data
            .find((level) => level.level_id === 1)
            ?.gender_counts.reduce((sum, gender) => sum + gender.count, 0) || 0
      ),
    };

    return {
      labels,
      datasets: [
        {
          label: "Reading at Grade Level",
          data: levelCounts[4],
          backgroundColor: "rgba(0, 102, 255, 0.7)", // ReadSpeak Blue
          borderColor: "rgba(0, 102, 255, 1)",
          borderWidth: 1,
        },
        {
          label: "Transitioning Reader",
          data: levelCounts[3],
          backgroundColor: "rgba(255, 204, 0, 0.7)", // ReadSpeak Yellow
          borderColor: "rgba(255, 204, 0, 1)",
          borderWidth: 1,
        },
        {
          label: "Developing Reader",
          data: levelCounts[2],
          backgroundColor: "rgba(0, 51, 153, 0.7)", // Darker Blue
          borderColor: "rgba(0, 51, 153, 1)",
          borderWidth: 1,
        },
        {
          label: "Emerging Reader",
          data: levelCounts[1],
          backgroundColor: "rgba(255, 153, 51, 0.7)", // Orange Accent
          borderColor: "rgba(255, 153, 51, 1)",
          borderWidth: 1,
        },
      ],
    };
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="w-full h-[400px] sm:h-[500px] md:h-[600px] lg:h-[400px]">
      <h2 className="text-lg font-semibold text-center mb-2">Student Distribution by Reading Level</h2>
      <Bar
        data={chartData}
        options={{
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              stacked: true,
              title: {
                display: true,
                text: "Number of Students",
                font: { weight: "bold" },
              },
            },
            y: {
              stacked: true,
              title: {
                display: true,
                text: "Sections",
                font: { weight: "bold" },
              },
            },
          },
          plugins: {
            legend: {
              position: "top",
              labels: {
                font: { size: 12 },
                color: "#333",
              },
            },
            tooltip: {
              callbacks: {
                label: function (context) {
                  const value = context.raw;
                  const label = context.dataset.label || "";
                  return `${label}: ${value}`;
                },
              },
            },
          },
        }}
      />
    </div>
  );
};

export default StudentCountChart;
