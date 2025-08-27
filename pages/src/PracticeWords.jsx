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
import { Square, Play } from "lucide-react";
const PracticeWords = () => {
  const navigate = useNavigate();
  const { student } = useAuth();
  const location = useLocation();
  const initialWord = location.state?.word;
  const [elapsedTime, setElapsedTime] = useState(0);
  const [audioFile2, setAudioFile] = useState(null);
  const [practiceWords, setPracticeWords] = useState([]);
  const [file, setFile] = useState(null);
  const [selectedWord, setSelectedWord] = useState(initialWord || null);
  const { isOpen, openModal, closeModal, Modal } = useModal();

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
      setScore(null);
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
        `/assessments/words/all/${student.user_id}`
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

  const [isSpeaking, setIsSpeaking] = useState(false);

  const toggleTextToSpeech = () => {
    if (isSpeaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      if (selectedWord && selectedWord.words) {
        // Ensure that words are properly joined into a full word or phrase
        const textContent =
          typeof selectedWord.words === "string"
            ? selectedWord.words
            : selectedWord.words.join("");

        console.log("Text to be spoken:", textContent); // Debugging line

        const utterance = new SpeechSynthesisUtterance(textContent);
        utterance.lang = "en-US";

        utterance.onend = () => {
          setIsSpeaking(false);
        };

        speechSynthesis.speak(utterance);
        setIsSpeaking(true);
      } else {
        console.error("No word selected for TTS.");
      }
    }
  };

  // Function to return encouragement messages
  const getEncouragementMessage = (score) => {
    if (score >= 90) return "Excellent work! You're a star! 🌟";
    if (score >= 75) return "You did a great job! Keep it up! 👍";
    if (score >= 50) return "Good effort! Practice makes perfect! 💪";
    return "Keep trying! You'll get better with practice! 🚀";
  };

  return (
    <div
      className="p-6 min-h-screen bg-cover bg-center flex flex-col items-center justify-center"
      style={{ backgroundImage: "url('/bg2.png')" }}
    >
      {/* Back Button */}
      {selectedWord && (
        <button
          className="absolute top-6 left-6 bg-blue-700 hover:bg-blue-800 text-white font-medium rounded-full p-3 shadow-md transition duration-300"
          onClick={backToPractice}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      )}

      <h1 className="text-4xl font-bold text-center text-blue-600 drop-shadow-lg">
        Practice Words
      </h1>

      {!selectedWord ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 mt-8">
          {practiceWords ? (
            practiceWords.map((entry) => (
              <div
                key={entry.practice_id}
                onClick={() => fetchPracticeWords(entry)}
                className="cursor-pointer bg-white/10 backdrop-blur-lg shadow-lg rounded-xl p-6 text-center text-gray-900 font-semibold transition duration-300 hover:bg-gray-900 hover:text-white"
              >
                {entry.words.join("")}
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-300">
              No practice words available.
            </p>
          )}
        </div>
      ) : (
        <>
          {/* Practice Section */}
          <div className="max-w-xl w-full mt-8 bg-white/20 backdrop-blur-lg shadow-xl rounded-2xl p-8 flex flex-col items-center">
            <button
              onClick={toggleTextToSpeech}
              className={`w-full flex items-center justify-center gap-3 py-3 text-white text-lg font-medium rounded-xl transition duration-300 ${
                isSpeaking
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isSpeaking ? <Square size={24} /> : <Play size={24} />}
              {isSpeaking ? "Stop" : "Learn to Pronounce"}
            </button>

            <h2 className="text-5xl font-extrabold mt-6 text-center text-gray-700 drop-shadow-md">
              {selectedWord.words.join("")}
            </h2>

            {/* Recording Section */}
            <div className="w-full mt-6 flex flex-col items-center space-y-4">
              <h3 className="text-lg font-semibold text-gray-700">
                Record Your Pronunciation
              </h3>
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
              {file && <span className="text-black">{file.name}</span>}
              <button
                onClick={handleRecordClick}
                className="w-full flex items-center justify-center gap-3 py-3 text-white rounded-xl text-lg font-medium shadow-md bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 transition duration-300"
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

              {audioURL && (
                <div className="w-full mt-4 p-4 bg-white/10 backdrop-blur-lg rounded-xl">
                  <p className="text-center text-white/80">Your Recording:</p>
                  <audio
                    controls
                    src={audioURL}
                    className="w-full mt-2"
                  ></audio>
                </div>
              )}

              <button
                onClick={handleSubmit}
                className="w-full py-3 text-white font-medium rounded-xl bg-green-500 hover:bg-green-600 transition duration-300"
              >
                Submit Pronunciation
              </button>

              {submissionMessage && (
                <p className="mt-2 text-center text-white/90">
                  {submissionMessage}
                </p>
              )}
            </div>
          </div>

          {/* Encouragement Message */}
          {/* Encouragement Message - Only show after submission */}
          {isSubmitted && (
            <div className="mt-8 w-full max-w-md bg-white/20 backdrop-blur-lg shadow-lg rounded-2xl p-6 text-center">
              <h3 className="text-2xl font-bold text-gray-700">
                Assessment Results
              </h3>
              <p className="text-lg mt-3 text-gray-700 font-medium">
                {getEncouragementMessage(score)}
              </p>
            </div>
          )}
        </>
      )}

      {/* Loading Screen */}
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

      {/* Back Button (Only on Word List) */}
      {!selectedWord && (
        <div className="text-center mt-10">
          <button
            onClick={() => navigate(-1)}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl shadow-md hover:bg-blue-700 transition duration-300"
          >
            Back
          </button>
        </div>
      )}
      <Modal />
    </div>
  );
};

export default PracticeWords;
