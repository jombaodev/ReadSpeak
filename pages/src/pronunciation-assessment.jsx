import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Mic, Square } from "lucide-react";
import { useAuth } from "./AuthContext";
import { dictionary as cmuDict } from "cmu-pronouncing-dictionary";
import {
  startRecording2,
  stopRecording2,
  pauseRecording,
  formatTime,
} from "./RecordingPronounciationAssessmentFunctions";
import api from "./api";
import { useReactMediaRecorder } from "react-media-recorder";
import Shepherd from "shepherd.js"; // Ensure Shepherd is imported
import "shepherd.js/dist/css/shepherd.css";
import useModal from "./useModal"; // Update with the correct path
import { HelpCircle, Play } from "lucide-react";

const PronunciationAssessment = () => {
  const [tour, setTour] = useState(null);

  useEffect(() => {
    const pronunciationTour = new Shepherd.Tour({
      defaultStepOptions: {
        cancelIcon: { enabled: true },
        classes: "shadow-md bg-purple-dark",
        scrollTo: { behavior: "smooth", block: "center" },
      },
      useModalOverlay: true,
    });

    pronunciationTour.addStep({
      id: "story-section",
      text: "This is where you read a passage and submit your recordings to assess your reading ability!",
      attachTo: { element: ".story-section", on: "bottom" },
      buttons: [
        {
          text: "Next",
          action: function () {
            console.log("Next clicked");
            this.next();
          },
        },
      ],
    });

    pronunciationTour.addStep({
      id: "recording-controls",
      text: "Here, you can start and stop your recording. Make sure to speak clearly!",
      attachTo: { element: ".recording-controls", on: "bottom" },
      buttons: [
        {
          text: "Next",
          action: function () {
            console.log("Next clicked");
            this.next();
          },
        },
      ],
    });

    pronunciationTour.addStep({
      id: "submit-button",
      text: "Click this button to submit your pronunciation assessment after recording.",
      attachTo: { element: ".submit-button", on: "top" },
      buttons: [
        {
          text: "Finish",
          action: function () {
            console.log("Tour completed");
            this.complete();
          },
        },
      ],
    });

    setTour(pronunciationTour);
  }, []);

  const startTour = () => {
    if (tour) {
      tour.start();
    }
  };

  // Hooks
  const navigate = useNavigate();
  const location = useLocation();
  const { id, title } = location.state || { title: "Default Story Title" };
  const { student } = useAuth();
  const { openModal, Modal, closeModal } = useModal(); // ✅ Use `openModal`

  // State Management
  const [assessment, setAssessment] = useState(null);
  const [isPaused, setIsPaused] = useState(false); // ✅ Add this line
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [file, setFile] = useState(null);
  const [audioFile2, setAudioFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [score, setScore] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [phonemeOutput, setPhonemeOutput] = useState("");
  const [transcription, setTranscription] = useState("");
  const [response, setResponse] = useState(null);
  const [practiceWords, setPracticeWords] = useState([]); // Store Practice Words
  const [practiceWords_ID, setPracticeWordsID] = useState([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Refs
  const recorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const [audioContext, setAudioContext] = useState(null);
  const [timerInterval, setTimerInterval] = useState(null);
  const [finalElapsedTime, setFinalElapsedTime] = useState(0);

  const [showWarning, setShowWarning] = useState(false); // State to handle warning visibility

  const handleFileUpload = (event) => {
    setFile(event.target.files[0]);
  };

  useEffect(() => {
    if (showWarning) {
      // Automatically hide the warning after 3 seconds
      const timer = setTimeout(() => {
        setShowWarning(false);
      }, 3000);

      // Cleanup the timer when the component unmounts or the warning is hidden
      return () => clearTimeout(timer);
    }
  }, [showWarning]);

  const handleViewResultClick = (attempt) => {
    if (!isSubmitted) {
      // Show the side warning
      setShowWarning(true);
    } else {
      // If submitted, hide warning and proceed
      setShowWarning(false);

      // Check if 'attempt' and 'attempt.history_id' exist before navigating
      if (attempt && attempt.history_id) {
        navigate("/PhonemeSubmissions", {
          state: {
            assessment_id: assessment.assessment_id, // Pass the assessment ID
            sub_id: attempt.history_id, // Pass the submission history ID
          },
        });
      } else {
        console.error("Attempt or history_id is missing.");
      }
    }
  };

  const { status, startRecording, stopRecording, mediaBlobUrl } =
    useReactMediaRecorder({ audio: true });

  // Handler to go back
  const handleBackClick = () => {
    navigate(-1);
  };

  useEffect(() => {
    if (!id) {
      navigate(-1); // Go back if no ID is present
      return;
    }

    const fetchAssessment = async () => {
      try {
        const response = await api.get(
          `/stages/assessment/pronunciation/${id}`
        );
        setAssessment(response.data);
        setLoading(false);
      } catch (err) {
        setError("An error occurred while fetching the data");
        setLoading(false);
      }
    };

    fetchAssessment();
  }, [id, navigate]);

  // Fetch assessment data
  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        const response = await api.get(
          `/stages/assessment/pronunciation/${id}`
        );
        setAssessment(response.data);
        setLoading(false);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setError("Sorry! There's no assessment assigned here.");
        } else {
          setError("An error occurred while fetching the data");
        }
        setLoading(false);
      }
    };

    fetchAssessment();
  }, [id]);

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
        setAudioUrl(audioPreviewUrl);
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

  if (loading) return <p>Loading...</p>; // Show a loading indicator
  if (error) return <p>{error}</p>; // Show an error message if any

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    setIsLoading(true);

    const validWavFile = file && file.name.toLowerCase().endsWith(".wav");

    if (!validWavFile && !mediaBlobUrl) {
      openModal(
        "Invalid File Format",
        "Please upload a valid .wav file or record your audio using the recorder."
      );
      setIsLoading(false);
      return;
    }

    if (validWavFile) {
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
      openModal(
        "Submission Error",
        "Please upload or record an audio file before submitting."
      );
      setIsLoading(false);
      return;
    }

    try {
      const response = await api.post(
        "/submissions/submit/phoneme/",
        formData,
        {
          params: {
            student_id: student.user_id,
            assessment_id: assessment.assessment.assessment_id,
            stage_id: assessment.stage_id,
          },
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      const score = response.data.score;
      setScore(score);
      setAudioUrl(response.data.audio_url);
      setPhonemeOutput(response.data.phoneme_output);
      setTranscription(response.data.transcription);
      setPracticeWords(response.data.practice_words_added);
      setPracticeWordsID(response.data.practiceWords_ID);

      // Open modal with encouragement message & play audio
      openEncouragementModal(score);

      console.log(
        "Fetching practice words for assessment ID:",
        response.data.practice_words_added,
        "Practice words ID: ",
        response.data.practiceWords_ID
      );

      setResponse(response.data);
      setError(null);
      setIsSubmitted(true);
    } catch (err) {
      console.error("Submission error:", err);
      setError(
        err.response ? err.response.data : "An unexpected error occurred."
      );
      openModal(
        "Submission Error",
        "An error occurred while submitting. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Function to open modal & play applause + encouragement audio
  const openEncouragementModal = (score) => {
    const message = getEncouragementMessage(score);
    const encouragementAudioSrc = getEncouragementAudio(score);
    const applauseAudioSrc = "/applause.mp3"; // Path to applause audio

    openModal(
      "Audio Recording Submitted Successfully!",
      <div className="flex flex-col items-center">
        <p className="text-2xl font-bold text-center mb-5">{message}</p>
        <p className="text-2xl font-bold text-center mb-4">Your Score: {score}%</p>
      </div>
    );

    // Play applause sound first
    if (applauseAudioSrc) {
      const applauseAudio = new Audio(applauseAudioSrc);
      applauseAudio.play();

      // After applause finishes (3s delay), play encouragement audio
      setTimeout(() => {
        if (encouragementAudioSrc) {
          const encouragementAudio = new Audio(encouragementAudioSrc);
          encouragementAudio.play();
        }
      }, 5000); // Adjust timing based on the applause audio length
    }
  };

  // Function to return encouragement messages
  const getEncouragementMessage = (score) => {
    if (score >= 90) return "Excellent work! You're a star! 🌟";
    if (score >= 75) return "You did a great job! Keep it up! 👍";
    if (score >= 50) return "Good effort! Practice makes perfect! 💪";
    return "Keep trying! You'll get better with practice! 🚀";
  };

  // Function to return encouragement audio file path
  const getEncouragementAudio = (score) => {
    if (score >= 90) return "/excellent.mp3";
    if (score >= 75) return "/great-job.mp3";
    if (score >= 50) return "/good-effort.mp3";
    return "/keep-trying.mp3";
  };

  const toggleTextToSpeech = () => {
    if (isSpeaking) {
      // Stop Text-to-Speech (TTS)
      speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      // Check if assessment data exists
      if (assessment && assessment.assessment.text_html) {
        // Create a temporary HTML element to extract plain text
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = assessment.assessment.text_html;
        const plainText = tempDiv.textContent || tempDiv.innerText || "";

        if (plainText.trim() === "") {
          console.error("No readable text content available for TTS.");
          return;
        }

        const utterance = new SpeechSynthesisUtterance(plainText);
        utterance.lang = "en-US";

        // When speech ends, reset the state
        utterance.onend = () => {
          console.log("Speech synthesis completed.");
          setIsSpeaking(false);
        };

        // Start speaking
        speechSynthesis.speak(utterance);
        setIsSpeaking(true);
      } else {
        console.error("No text content available for TTS.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-blue-800 text-white relative p-8">
      {/* Warning Message */}
      {showWarning && (
        <div className="fixed top-5 right-5 bg-red-600 text-white p-4 rounded-lg shadow-xl text-lg">
          <p>Please submit the assessment before viewing the result.</p>
        </div>
      )}

      <div className="container mx-auto">
        {/* Back & How to Use Buttons */}
        <div className="flex justify-between items-center mb-6">
          <button
            type="button"
            className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center"
            onClick={handleBackClick}
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="sr-only">Go back</span>
          </button>

          <button
            onClick={startTour}
            className="flex items-center text-gray-300 hover:text-white"
          >
            <HelpCircle size={24} className="mr-2" />
            <span className="font-medium">How to Use</span>
          </button>
        </div>

        {/* Main Section: Character + Story */}
        <div className="flex gap-8">
          {/* Character on the Left */}
          <div className="w-24 sm:w-32 md:w-40 lg:w-48 xl:w-56 flex-shrink-0">
            <img
              src="/maleAdventurer/character_maleAdventurer_jump.png"
              alt="Character"
              className="w-full h-auto"
            />
          </div>

          {/* Story Content on the Right */}
          <div className="flex-1">
            {/* Title & Narration Button */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-4xl font-bold">
                {assessment
                  ? assessment.assessment.assessment_title
                  : "Loading..."}
              </h2>
              <button
                onClick={toggleTextToSpeech}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-white text-lg font-medium transition duration-200 ${
                  isSpeaking
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {isSpeaking ? <Square size={20} /> : <Play size={20} />}
                {isSpeaking ? "Stop" : "Learn to Pronounce"}
              </button>
            </div>

            {/* Story Content */}
            <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-200">
              {assessment ? (
                <div
                  className="text-2xl text-gray-800 leading-loose"
                  style={{ lineHeight: "1.8", letterSpacing: "0.09em" }}
                  dangerouslySetInnerHTML={{
                    __html: assessment.assessment.text_html,
                  }}
                />
              ) : (
                <p>No content available</p>
              )}
            </div>
          </div>
        </div>

        {/* Audio Upload Section */}
        <div className="mb-8 relative">
          <label className="block mb-2 text-lg font-medium">
            Upload Audio File:
          </label>
          <div className="flex items-center">
            {/* Hidden File Input */}
            <input
              type="file"
              id="fileInput"
              className="hidden"
              onChange={(e) => setFile(e.target.files[0])}
            />

            {/* Custom Upload Button */}
            <button
              onClick={() => document.getElementById("fileInput").click()}
              className="bg-gray-200 text-black px-4 py-2 rounded-md mr-2"
            >
              Choose File
            </button>

            {/* Display Selected File Name */}
            {file && <span className="text-white">{file.name}</span>}

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="submit-button text-lg bg-blue-600 text-white px-4 py-2 rounded-md ml-2"
            >
              {isLoading ? "Submitting..." : "Submit"}
            </button>
          </div>

          {/* Loading Overlay */}
          {isLoading && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center">
                <svg
                  className="animate-spin h-10 w-10 text-blue-600 mb-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0l4 4-4 4V6a6 6 0 00-6 6z"
                  ></path>
                </svg>
                <p className="text-lg font-medium text-gray-700">
                  Processing...
                </p>
              </div>
            </div>
          )}
        </div>

        {audioUrl && (
          <div className="mt-4">
            <p className="text-lg">Preview Recorded Audio:</p>
            <audio controls src={audioUrl}></audio>
          </div>
        )}

        {/* Recording Controls Section */}
        <div className="recording-controls flex flex-col items-center mb-8">
          {isRecording && (
            <div className="text-lg font-bold mb-2">
              Recording Time: {formatTime(elapsedTime)}
            </div>
          )}

          <button
            onClick={handleRecordClick}
            className={`flex items-center justify-center w-20 h-20 rounded-full text-white transition duration-200 shadow-lg ${
              isRecording
                ? "bg-red-600 hover:bg-red-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isRecording ? <Square size={40} /> : <Mic size={40} />}
          </button>
        </div>

        {/* Modal for initial notification */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-md shadow-lg text-center max-w-lg w-full">
              <h3 className="text-2xl font-bold mb-4">Assessment Complete</h3>
              <p className="text-lg">Your score: {score}%</p>

              <button
                onClick={() => setShowModal(false)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md mt-6 w-full"
              >
                View Results
              </button>
            </div>
          </div>
        )}

        <Modal />
      </div>
    </div>
  );
};

export default PronunciationAssessment;
