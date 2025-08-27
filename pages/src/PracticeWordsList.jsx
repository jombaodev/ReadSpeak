import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import api from "./api";
import { PlayCircle, StopCircle, ArrowLeft } from "lucide-react";
import { useReactMediaRecorder } from "react-media-recorder";
import useModal from "./useModal";
import {
  startRecording2,
  stopRecording2,
  pauseRecording,
  formatTime,
} from "./RecordingPronounciationAssessmentFunctions";
const PracticeWordsList = () => {
  const navigate = useNavigate();
  const { student } = useAuth();
  const location = useLocation();
  const initialWord = location.state?.word;
  const [elapsedTime, setElapsedTime] = useState(0);
  const [audioFile2, setAudioFile] = useState(null);
  const [practiceWords, setPracticeWords] = useState([]);
  const [file, setFile] = useState(null);
  const [selectedWord, setSelectedWord] = useState(initialWord || null);
  const targetStudentId = location.state?.targetStudent;

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [submissionMessage] = useState("");
  const { mediaBlobUrl } = useReactMediaRecorder({ audio: true });
  const [isLoading, setIsLoading] = useState(false);
  const [score, setScore] = useState(null);
  const [phonemeOutput, setPhonemeOutput] = useState(null);
  const [transcription, setTranscription] = useState(null);
  const [practiceWordsID, setPracticeWordsID] = useState(null);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Refs
  const recorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const [audioContext, setAudioContext] = useState(null);
  const [timerInterval, setTimerInterval] = useState(null);
  const [finalElapsedTime, setFinalElapsedTime] = useState(0);
  const [setIsPaused] = useState(false); // ✅ Add this line

  const fetchPracticeWords = async (word) => {
    if (!word || !word.practice_id) return;

    try {
      const response = await api.get(`/assessments/words/${word.practice_id}`);
      setSelectedWord(response.data);
    } catch (err) {
      console.error("Submission error:", err);
      if (err.response) {
        console.log("Error response data:", err.response.data);
        console.log("Error status:", err.response.status);
        console.log("Error headers:", err.response.headers);
      } else {
        console.log("No response received:", err);
      }
    }
  };

  const fetchAllWords = async () => {
    try {
      const response = await api.get(
        `/assessments/words/all/${targetStudentId}`
      );
      setPracticeWords(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Error fetching words:", err);
    }
  };

  const backToPractice = () => {
    setSelectedWord(null);
    fetchAllWords();
  };

  useEffect(() => {
    if (!student) return;

    fetchAllWords();

    if (!initialWord) {
      fetchAllWords();
    }
  }, [student, initialWord]);

  const handleRecordClick = async (e) => {
    console.log("setIsPaused exists?", typeof setIsPaused); // Debugging

    if (isRecording) {
      const recordedFile = await stopRecording2(
        e,
        timerInterval,
        recorderRef,
        mediaStreamRef,
        setFile,
        setAudioFile,
        setIsRecording,
        setElapsedTime,
        setFinalElapsedTime,
        setTimerInterval,
        audioContext
      );

      if (recordedFile) {
        console.log("done record");
        const audioPreviewUrl = URL.createObjectURL(recordedFile);
        setAudioURL(audioPreviewUrl);
      }
    } else {
      await startRecording2(
        setAudioContext,
        recorderRef,
        mediaStreamRef,
        setIsRecording,
        setIsPaused,
        setElapsedTime,
        setTimerInterval
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    setIsLoading(true);

    if (file) {
      formData.append("file", file);
      formData.append("file2", file);
    } else if (mediaBlobUrl) {
      const audioBlob = await fetch(mediaBlobUrl).then((r) => r.blob());
      const audioFile = new File([audioBlob], "voice.wav", {
        type: "audio/wav",
      });

      formData.append("file", audioFile);
      formData.append("file2", audioFile);
    } else {
      alert("Please upload or record an audio file before submitting.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await api.post(
        "/submissions/submit/practice/",
        formData,
        {
          params: {
            student_id: student.user_id,
            practice_id: selectedWord.practice_id,
          },
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      setScore(response.data.score);
      // setAudioUrl(response.data.audio_url);
      setPhonemeOutput(response.data.phoneme_output);
      setTranscription(response.data.transcription);
      setPracticeWords(response.data.practice_words_added);
      setPracticeWordsID(response.data.practiceWords_ID);

      openModal(
        "Submission Successful",
        `Your score is ${response.data.score}% 😊`
      );
      console.log(
        "Fetching practice words for assessment ID:",
        response.data.practice_words_added,
        "Practice words ID: ",
        response.data.practiceWords_ID
      );

      setResponse(response.data);
      setError(null);

      // Set submission state to true
      setIsSubmitted(true);
    } catch (err) {
      console.error("Submission error:", err);
      setError(
        err.response ? err.response.data : "An unexpected error occurred."
      );
    } finally {
      setIsLoading(false);
      // setShowModal(true);
    }
  };

  const { Modal, openModal, closeModal } = useModal();

  return (
    <div
      className="p-6 min-h-screen bg-cover bg-center"
      style={{ backgroundImage: "url('/bg2.png')" }}
    >
      {/* Show Back Button (Icon) when in recording controls */}
      {selectedWord ? (
        <button
          type="button"
          className="text-white mb-7 bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center me-2 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
          onClick={backToPractice} // Go back to word selection
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="sr-only">Go back</span>
        </button>
      ) : null}

      <h1 className="text-3xl font-bold text-center mb-6 text-blue-600">
        Practice Words
      </h1>

      {!selectedWord ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-4">
          {practiceWords ? (
            practiceWords.map((entry) => (
              <div
                key={entry.practice_id}
                className="cursor-pointer bg-white shadow-md rounded-lg p-4 text-center text-lg font-semibold text-gray-800 hover:bg-blue-100"
              >
                {entry.words.join("")}
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-700">
              No practice words available.
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="practice-section max-w-4xl mx-auto mt-4 bg-white shadow-md rounded-lg p-6">
            <div className="mt-6 p-4 bg-gray-100 rounded-md flex flex-col items-center">
              <h2 className="text-5xl font-bold mb-4 text-center">
                {selectedWord.words.join("")}
              </h2>
            </div>

            {/* Recording Controls */}
            <div className="mt-6 p-4 rounded-md flex flex-col items-center">
              <h3 className="text-lg font-semibold mb-2">
                Record Your Pronunciation
              </h3>

              {/* Toggle Recording Button */}
              <button
                onClick={handleRecordClick}
                className="flex items-center gap-2 px-6 py-2 text-white rounded-md bg-blue-600 hover:bg-blue-700"
              >
                {isRecording ? (
                  <>
                    <StopCircle size={24} /> Stop Recording
                  </>
                ) : (
                  <>
                    <PlayCircle size={24} /> Start Recording
                  </>
                )}
              </button>

              {/* Audio Playback */}
              {audioURL && (
                <div className="mt-4">
                  <p className="text-gray-700">Your Recording:</p>
                  <audio controls src={audioURL} className="mt-2"></audio>
                </div>
              )}

              {/* Submission Button */}
              <button
                onClick={handleSubmit}
                className="mt-4 px-6 py-2 text-white rounded-md bg-green-600 hover:bg-green-700"
              >
                Submit Pronunciation
              </button>

              {submissionMessage && (
                <p className="mt-2 text-center text-gray-800 font-medium">
                  {submissionMessage}
                </p>
              )}
            </div>
          </div>

          {/* Assessment Results Card moved outside practice-section */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6 max-w-4xl mx-auto mt-4">
            <h3 className="text-2xl font-bold text-center mb-4">
              Assessment Results
            </h3>
            <div className="text-center">
              <p className="text-xl mb-2">
                Score: <span className="font-bold text-blue-600">{score}%</span>
              </p>
            </div>
          </div>
        </>
      )}

      {/* Loading screen */}
      {isLoading && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 z-50">
          <div className="flex flex-col items-center bg-white p-6 rounded-lg shadow-lg">
            <div className="loader border-t-4 border-blue-500 border-solid rounded-full w-12 h-12 animate-spin"></div>
            <p className="mt-4 text-gray-700 font-medium">
              Processing your submission...
            </p>
          </div>
        </div>
      )}

      {/* Show Back (Text Button) when on word list */}
      {!selectedWord && (
        <div className="text-center mt-6">
          <button
            onClick={() => navigate(-1)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md shadow-md hover:bg-blue-700"
          >
            Back
          </button>
        </div>
      )}
    </div>
  );
};

export default PracticeWordsList;
