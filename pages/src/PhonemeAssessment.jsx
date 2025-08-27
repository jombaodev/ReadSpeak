//This is a temporary file
// import React, { useState } from "react";
// import api from "./api";

// const PhonemeAssessment = () => {
//   const studentId = 2;
//   const assessmentId = 3;
//   const [file, setFile] = useState(null);
//   const [file2, setFile2] = useState(null);
//   const [response, setResponse] = useState(null);
//   const [error, setError] = useState(null);
//   const [isLoading, setIsLoading] = useState(false); // Loading state
//   const [score, setScore] = useState(null);
//   const [audioUrl, setAudioUrl] = useState(null);
//   const [phonemeOutput, setPhonemeOutput] = useState(null);
//   const [transcription, setTranscription] = useState(null);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     console.log("Submit button clicked"); // Check if this logs in the console

//     const formData = new FormData();

//     setIsLoading(true); // Start loading state
//     formData.append("file", file);
//     formData.append("file2", file);

//     try {
//       const res = await api.post(
//         `submit/phoneme/?student_id=${studentId}&assessment_id=${assessmentId}`,
//         formData,
//         {
//           headers: {
//             "Content-Type": "multipart/form-data",
//           },
//         }
//       );

//       // Check if the response has data
//       console.log("API Response:", response); // Log the entire response object for debugging

//       if (response && response.data) {
//         // Extract data from the response
//         const { score, audio_url, phoneme_output, transcription } =
//           response.data;

//         // Assuming the backend sends back the score and other details
//         setScore(response.data.score);
//         setAudioUrl(response.data.audio_url);
//         setPhonemeOutput(response.data.phoneme_output);
//         setTranscription(response.data.transcription);
//       } else {
//         console.error("No data returned from the API");
//       }

//       alert("Files have been submitted successfully!"); // Alert on successful submission
//       setResponse(res.data); // Save response data
//       setError(null); // Clear any previous errors
//     } catch (err) {
//       console.error("Submission error:", err);
//       setError(
//         err.response ? err.response.data : "An unexpected error occurred."
//       );
//     } finally {
//       setIsLoading(false); // End loading state
//     }
//   };

//   return (
//     <div>
//       <h2>Submit Phoneme Assessment</h2>
//       <form onSubmit={handleSubmit}>
//         <div>
//           <label>
//             Audio File:
//             <input
//               type="file"
//               onChange={(e) => setFile(e.target.files[0])}
//               required
//             />
//           </label>
//         </div>
//         <button type="submit" disabled={isLoading}>
//           {isLoading ? "Submitting..." : "Submit"}
//         </button>
//       </form>

//       {score !== null && (
//         <div>
//           <h2>Score: {score}%</h2>
//           <p>
//             Audio URL:{" "}
//             <a href={audioUrl} target="_blank" rel="noopener noreferrer">
//               View Audio
//             </a>
//           </p>
//           <p>Phoneme Output: {phonemeOutput}</p>
//           <p>Transcription: {transcription}</p>
//         </div>
//       )}

//       {error && (
//         <div style={{ color: "red" }}>
//           <h3>Error</h3>
//           {typeof error === "string" ? (
//             <p>{error}</p>
//           ) : (
//             <pre>{JSON.stringify(error, null, 2)}</pre>
//           )}
//         </div>
//       )}
//     </div>
//   );
// };

// export default PhonemeAssessment;

import React, { useState } from 'react';
import axios from 'axios';

const PhonemeAssessment = () => {
  const [file1, setFile1] = useState(null); // For the first file (audio file)
  const [file2, setFile2] = useState(null); // For the second file (possibly additional data)
  const [score, setScore] = useState(null);
  const [audioUrl, setAudioUrl] = useState('');
  const [phonemeOutput, setPhonemeOutput] = useState('');
  const [transcription, setTranscription] = useState('');

  const handleFile1Change = (e) => setFile1(e.target.files[0]);
  const handleFile2Change = (e) => setFile2(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file1 || !file2) {
      alert("Please select both files before submitting.");
      return;
    }

    const formData = new FormData();
    formData.append('file', file1);
    formData.append('file2', file2);

    try {
      // Make the API request to the FastAPI backend
      const response = await axios.post('http://localhost:8000/submit/phoneme/', formData, {
        params: {
          student_id: 2,    // Use actual student_id
          assessment_id: 3 // Use actual assessment_id
        },
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Update state with the response data
      setScore(response.data.score);
      setAudioUrl(response.data.audio_url);
      setPhonemeOutput(response.data.phoneme_output);
      setTranscription(response.data.transcription);

    } catch (error) {
      console.error('Error submitting phoneme assessment:', error);
      alert('An error occurred while submitting the phoneme assessment.');
    }
  };

  return (
    <div>
      <h2>Submit Phoneme Assessment</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="file1">Audio File 1</label>
          <input type="file" id="file1" accept="audio/*" onChange={handleFile1Change} required />
        </div>
        <div>
          <label htmlFor="file2">Audio File 2</label>
          <input type="file" id="file2" accept="audio/*" onChange={handleFile2Change} required />
        </div>
        <button type="submit">Submit Assessment</button>
      </form>

      {score !== null && (
        <div>
          <h3>Assessment Results</h3>
          <p>Score: {score}%</p>
          <p>Audio URL: <a href={audioUrl} target="_blank" rel="noopener noreferrer">View Audio</a></p>
          <p>Phoneme Output: {phonemeOutput}</p>
          <p>Transcription: {transcription}</p>
        </div>
      )}
    </div>
  );
};

export default PhonemeAssessment;
