import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "./api";
import { Play, Square, ArrowLeft } from "lucide-react";

const PhonemeSubmissions = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { assessment_id, sub_id } = location.state; // Fallback title
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const handleBackClick = () => {
    navigate(-1);
  };

  // Fetch assessment data
  useEffect(() => {
    const fetchAssessment = async () => {
      try {
        const response = await api.get(`/submissions/${sub_id}/`);
        setAssessment(response.data);
        console.log(response.data);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setError("Assessment not found");
        } else {
          setError("An error occurred while fetching the data");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAssessment();
  }, [sub_id]);

  if (loading) return <p>Loading...</p>; // Show a loading indicator
  if (error) return <p>{error}</p>; // Show an error message if any

  const toggleTextToSpeech = () => {
    if (isSpeaking) {
      // Stop TTS
      speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      // Start TTS
      if (assessment && assessment.text_content) {
        const utterance = new SpeechSynthesisUtterance(assessment.text_content);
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

  const comparePhonemes = (userPhonemes, correctPhonemes) => {
    if (!userPhonemes || !correctPhonemes) return null;

    const maxLength = Math.max(userPhonemes.length, correctPhonemes.length);
    const comparedWords = [];

    for (let wordIndex = 0; wordIndex < maxLength; wordIndex++) {
      const userWord = userPhonemes[wordIndex] || "";
      const correctWord = correctPhonemes[wordIndex] || "";

      if (wordIndex >= correctPhonemes.length) {
        comparedWords.push(
          <span key={wordIndex} style={{ color: "red" }}>
            {userWord}
          </span>
        );
        continue;
      }

      const alignment = alignStrings(userWord, correctWord);
      const alignedUser = alignment.alignedUser;
      const alignedCorrect = alignment.alignedCorrect;
      let comparedWord = "";

      for (let i = 0; i < alignedUser.length; i++) {
        if (alignedUser[i] === alignedCorrect[i]) {
          if (alignedUser[i] !== "-") {
            comparedWord += `<span style="color: green;">${alignedUser[i]}</span>`;
          }
        } else {
          if (alignedUser[i] === "-") {
            comparedWord += `<span style="color: grey;">${alignedCorrect[i]}</span>`;
          } else if (alignedCorrect[i] === "-") {
            comparedWord += `<span style="color: red;">${alignedUser[i]}</span>`;
          } else {
            comparedWord += `<span style="color: red;">${alignedUser[i]}</span>`;
          }
        }
      }
      comparedWords.push(
        <span
          key={wordIndex}
          dangerouslySetInnerHTML={{ __html: comparedWord }}
        ></span>
      );
      if (wordIndex < maxLength - 1) {
        comparedWords.push(" "); // Add space between words
      }
    }
    return comparedWords;
  };

  //this shit uses dynamic programming shiz, wagner-fischer algo
  const alignStrings = (str1, str2) => {
    const m = str1.length;
    const n = str2.length;
    const dp = Array(m + 1)
      .fill(null)
      .map(() => Array(n + 1).fill(0));

    for (let i = 0; i <= m; i++) {
      dp[i][0] = i;
    }
    for (let j = 0; j <= n; j++) {
      dp[0][j] = j;
    }

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (str1[i - 1] === str2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = Math.min(
            dp[i - 1][j] + 1,
            dp[i][j - 1] + 1,
            dp[i - 1][j - 1] + 1
          );
        }
      }
    }

    let i = m;
    let j = n;
    let alignedStr1 = "";
    let alignedStr2 = "";

    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && str1[i - 1] === str2[j - 1]) {
        alignedStr1 = str1[i - 1] + alignedStr1;
        alignedStr2 = str2[j - 1] + alignedStr2;
        i--;
        j--;
      } else if (j > 0 && (i === 0 || dp[i][j] === dp[i][j - 1] + 1)) {
        alignedStr1 = "-" + alignedStr1;
        alignedStr2 = str2[j - 1] + alignedStr2;
        j--;
      } else {
        alignedStr1 = str1[i - 1] + alignedStr1;
        alignedStr2 = "-" + alignedStr2;
        i--;
      }
    }

    return { alignedUser: alignedStr1, alignedCorrect: alignedStr2 };
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center"
      style={{ backgroundImage: "url('/bg2.png')" }}
    >
      <div className="container mx-auto p-12">
        <button
          type="button"
          className="text-white mb-5 bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center"
          onClick={handleBackClick}
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="sr-only">Go back</span>
        </button>
        <span className="ml-2 text-md font-bold text-gray-800"></span>

        {/* Story Section */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-4xl font-bold">
              Title: {assessment.assessment_title}
            </h2>
            <button
              onClick={toggleTextToSpeech}
              className={`flex items-center justify-center gap-2 px-4 py-2 rounded-md text-white text-lg font-medium transition duration-200 ${
                isSpeaking
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isSpeaking ? <Square size={20} /> : <Play size={20} />}
              {isSpeaking ? "Stop" : "Learn to Pronounce"}
            </button>
          </div>

          {/* Displaying the story title */}
          <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-200 max-w-8xl mx-auto">
            {assessment ? (
              <div
                className="text-2xl text-gray-800 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: assessment.text_content }}
              />
            ) : (
              <p>No content available</p>
            )}
          </div>
        </section>

        {/* Assessment Result and Comparison */}
        <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-200 mt-8 w-full max-w-8xl mx-auto">
          {/* Assessment Score */}
          <h3 className="text-2xl font-bold mb-4 text-center">
            Assessment Results
          </h3>
          <p className="text-3xl font-bold text-blue-600 text-center">
            {assessment.score}%
          </p>

          {/* Your Answer */}
          <div className="mt-6">
            <h4 className="text-xl font-semibold mb-2">Your Answer:</h4>
            <p className="break-words max-w-full">
              {comparePhonemes(
                assessment.phoneme_output,
                assessment.phoneme_content
              )}
            </p>
          </div>

          {/* Correct Answer */}
          <div className="mt-6">
            <h4 className="text-xl font-semibold mb-2">Correct Answer:</h4>
            <p className="break-words max-w-full">
              {assessment.phoneme_content.join(" ")}
            </p>
          </div>

          {/* Audio Player */}
          <div className="mt-6">
            <h4 className="text-xl font-semibold mb-2">
              Your Audio Recording:
            </h4>
            <div className="mt-4 bg-gray-100 p-3 rounded-lg">
              <audio
                className="w-full rounded-lg"
                controls
                src={assessment.student_audio_url}
              />
            </div>
            <h4 className="text-xl font-semibold mb-2 mt-10">
              Listen to your Teacher's Recording:
            </h4>
            <div className="mt-4 bg-gray-100 p-3 rounded-lg">
              <audio
                className="w-full rounded-lg"
                controls
                src={assessment.assessment_audio_url}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhonemeSubmissions;
