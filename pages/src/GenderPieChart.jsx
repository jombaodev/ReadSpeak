import React, { useEffect, useState } from "react";
import api from "./api";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const GenderPieChart = () => {
  const [chartData, setChartData] = useState(null);
  const [studentCounts, setStudentCounts] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get("/stats/students/gender-distribution");
        const data = response.data;

        setStudentCounts(data);

        // ReadSpeak Theme Colors
        const colors = {
          Male: "#0066FF", // Blue
          Female: "#FFD700", // Yellow
          Other: "#A0A0A0", // Gray
        };

        setChartData({
          labels: data.map((item) => item.gender),
          datasets: [
            {
              label: "Students by Gender",
              data: data.map((item) => item.total_students),
              backgroundColor: data.map((item) => colors[item.gender] || "#D3D3D3"),
              borderColor: "#FFFFFF",
              borderWidth: 2,
            },
          ],
        });
      } catch (error) {
        console.error("Error fetching gender data:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="flex flex-col items-center bg-white p-6 shadow-md rounded-lg w-full max-w-md">
      <h2 className="text-lg font-semibold text-blue-600 mb-4">Gender Distribution</h2>
      {chartData ? (
        <div className="w-72 h-72">
          <Pie 
            data={chartData} 
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: "bottom",
                  labels: {
                    font: { size: 14, weight: "bold" },
                    color: "#333",
                  },
                },
                tooltip: {
                  callbacks: {
                    label: (context) => {
                      return `${context.label}: ${context.raw} students`;
                    },
                  },
                },
              },
            }} 
          />
        </div>
      ) : (
        <p className="text-gray-500">Loading...</p>
      )}
      <div className="mt-4 text-center">
        {studentCounts.map((item) => (
          <p key={item.gender} className="text-gray-700">
            <strong className="text-blue-500">{item.gender}:</strong> {item.total_students} students
          </p>
        ))}
      </div>
    </div>
  );
};

export default GenderPieChart;
