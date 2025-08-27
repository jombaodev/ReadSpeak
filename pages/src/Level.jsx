import React, { useState, useEffect } from "react";
import { StarIcon, VolumeUpIcon } from "@heroicons/react/solid";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "./api";
import { useAuth } from "./AuthContext";
import { ArrowLeft } from "lucide-react";
import MaleAdventurerAnimatedCharacter from "./MaleAdventurerAnimatedCharacter";

const Level = () => {
  const location = useLocation();
  const [popover, setPopover] = useState(null);
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0 });
  const [levels, setLevels] = useState([]);
  const [error, setErrorMessage] = useState(null);
  const { student } = useAuth();
  const navigate = useNavigate();
  const [audioPlayed, setAudioPlayed] = useState(false);
  const [audioInstance, setAudioInstance] = useState(null);

  useEffect(() => {
    if (!audioPlayed && !audioInstance) {
      // Prevent multiple instances
      const audio = new Audio("/hello.mp3");
      setAudioInstance(audio); // Store instance

      audio
        .play()
        .then(() => setAudioPlayed(true))
        .catch((err) => console.log("Autoplay blocked:", err));
    }

    return () => {
      if (audioInstance) {
        audioInstance.pause();
        audioInstance.currentTime = 0;
      }
    };
  }, [audioPlayed, audioInstance]); // Dependency array includes audioInstance

  const handleBackClick = () => {
    navigate("/");
  };

  const handleClick = (level, event) => {
    const rect = event.target.getBoundingClientRect();
    const top = rect.top + window.scrollY + rect.height / 2;
    const left = rect.left + window.scrollX + rect.width + 10;
    setPopoverPosition({ top, left });
    setPopover(level);

    // Play button sound effect on click
    const buttonAudio = new Audio("/button-4-214382.mp3");
    buttonAudio.play();
  };

  // Hide popover when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".popover") && popover) {
        setPopover(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [popover]);

  useEffect(() => {
    getStages();
  }, []);

  const getStages = async () => {
    try {
      console.log(student);
      const response = await api.get(`/stages/${student.level}`);
      setLevels(response.data);
    } catch (error) {
      setErrorMessage(
        error.response ? error.response.data.detail : "An error occurred"
      );
    }
  };

  // Function to calculate alternating positions
  const calculateAlternatePosition = (index, total) => {
    const containerWidth = 300; // Adjust this based on your container width
    const leftPosition =
      index % 2 === 0 ? containerWidth * 0.25 : containerWidth * 0.75;
    const verticalPosition = index * 80 + 50; // Adjust vertical spacing
    return { x: leftPosition, y: verticalPosition };
  };

  const isLevelUnlocked = (stageSequence) => {
    return stageSequence <= student.current_stage; // Or <= student.current_stage to lock the next
  };

  const isLevelCompleted = (stageSequence) => {
    return stageSequence <= student.current_stage;
  };

  const [audio] = useState(new Audio("/hello.mp3"));

  const handlePlayAudio = () => {
    if (audio.paused) {
      audio.play();
    }
  };

  const [selectedLevel, setSelectedLevel] = useState(null);

  const handleLevelClick = (levelData, event) => {
    setSelectedLevel(levelData);
    handleClick(levelData, event); // Keep existing click logic
  };

  useEffect(() => {
    const handleStartClick = () => {
      localStorage.setItem("startPronunciationTour", "true");
    };

    const checkStartButton = () => {
      const startButton = document.querySelector(".start-btn");
      if (startButton) {
        startButton.addEventListener("click", handleStartClick);
        return () => startButton.removeEventListener("click", handleStartClick);
      }
    };

    // Run the function after a delay to wait for the button to appear in the DOM
    const observer = new MutationObserver(() => checkStartButton());
    observer.observe(document.body, { childList: true, subtree: true });

    // Cleanup when component unmounts
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="bg-[#0855C1] flex flex-col items-center min-h-screen bg-cover bg-center text-white p-4 relative overflow-x-hidden overflow-y-auto"
      // style={{ backgroundImage: "url('/bg.png')" }}
    >
      {/* Back Button - Fixed */}
      <div className="fixed top-4 left-4 z-50 p-3">
        <button
          type="button"
          className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-full text-sm p-2.5"
          onClick={handleBackClick}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      {/* Wrapper for animated character, info box, and levels */}
      <div className="relative flex flex-col md:flex-row items-center justify-center w-full">
        {/* Wrapper for Animated Character & Level Info Box */}
        <div className="flex flex-col items-center justify-center w-full md:w-1/3 md:sticky md:top-10">
          {/* Centered Animated Character */}
          <div className="flex flex-col items-center scale-100 md:scale-125 lg:scale-150 mb-10 md:mb-14 lg:mb-16">
            <button onClick={handlePlayAudio} className="focus:outline-none">
              <div className="scale-[1] md:scale-[1.2] lg:scale-[1.5]">
                <MaleAdventurerAnimatedCharacter />
              </div>
            </button>
          </div>

          {/* Level Information Box */}
          <div className="w-[90%] sm:w-full max-w-lg bg-white/20 backdrop-blur-2xl text-white p-6 rounded-2xl shadow-xl text-center mx-auto my-4 sm:mr-4 md:my-0">
            {selectedLevel ? (
              <>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold">
                  {selectedLevel.stage_name}
                </h2>
                <p
                  className={`text-base sm:text-lg md:text-xl mt-2 ${
                    selectedLevel.pronunciation_assessment_id
                      ? "text-lime-300"
                      : "text-yellow-300"
                  }`}
                >
                  Type:{" "}
                  {selectedLevel.pronunciation_assessment_id
                    ? "Pronunciation Test"
                    : "Comprehension Test"}
                </p>

                {isLevelUnlocked(selectedLevel.stage_sequence) ? (
                  <Link
                    to={
                      selectedLevel.pronunciation_assessment_id
                        ? "/pronunciation-assessment"
                        : "/ExamPage"
                    }
                    state={{
                      title: selectedLevel.assessment_title,
                      id: selectedLevel.stage_id,
                    }}
                  >
                    <button
                      className="start-btn bg-[#FFA53B] w-full py-2 mt-4 rounded-lg text-white transition hover:bg-purple-600"
                      onClick={() => navigate("/pronunciation-assessment")}
                    >
                      START
                    </button>
                  </Link>
                ) : (
                  <>
                    <button
                      disabled
                      className="bg-gray-400 w-full py-2 mt-4 rounded-lg text-white cursor-not-allowed"
                    >
                      START
                    </button>
                    <p className="text-red-500 mt-2">
                      Please clear previous levels first.
                    </p>
                  </>
                )}
              </>
            ) : (
              <p className="text-lg font-semibold">
                Hello! Select a stage level to start reading.
              </p>
            )}
          </div>
        </div>

        {/* Levels Section - 3x3 Grid */}
        <div className=" w-full max-w-3xl relative flex flex-col items-center justify-center md:ml-auto md:mr-10 mx-auto min-h-screen">
          <div className="level-selection-btn w-full max-w-5xl bg-white/20 backdrop-blur-2xl p-10 rounded-2xl shadow-xl grid grid-cols-3 mx-auto gap-12 place-items-center mt-6 md:mt-0">
            {levels.map((levelData, index) => (
              <div
                key={levelData.stage_id}
                className={`w-24 h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 flex items-center justify-center rounded-full hover:opacity-100 transition-transform transform hover:scale-110 p-6 ${
                  isLevelCompleted(levelData.stage_sequence)
                    ? "bg-yellow-400" // Completed levels in yellow
                    : "bg-gray-700 opacity-50 hover:bg-[#FFA53B]" // Unfinished levels in gray
                }`}
                onClick={(event) => handleLevelClick(levelData, event)}
              >
                <div className="relative flex items-center justify-center w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28">
                  <StarIcon className="w-14 h-14 md:w-16 md:h-16 lg:w-18 lg:h-18 text-white" />
                  <span className="absolute text-black font-bold text-md md:text-lg lg:text-xl">
                    {levelData.stage_sequence}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Level;
