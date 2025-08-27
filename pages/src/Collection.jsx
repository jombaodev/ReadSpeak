import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, Star } from "lucide-react";
import {
  maleAdventurerPoses,
  femaleAdventurerPoses,
  malePoses,
  femalePoses,
  zombiePoses,
  robotPoses,
} from "./poses";

const Achievement = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const totalStars = location.state?.totalStars || 0;

  return (
    <div className="bg-[#0855C1] min-h-screen flex flex-col items-center p-4">
      {/* Back Button */}
      <button
        className="text-white bg-blue-700 hover:bg-blue-800 p-2 rounded-full absolute top-4 left-4"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="w-6 h-6" />
      </button>

      {/* Achievements Title */}
      <h1 className="text-white text-3xl sm:text-4xl md:text-5xl font-bold mt-6">
        🏆 Achievements
      </h1>

      {/* Total Stars */}
      <p className="text-white flex items-center mt-4 text-lg sm:text-xl md:text-2xl font-semibold">
        <Star className="w-8 h-8 text-yellow-400 mr-2" fill="currentColor" />
        Total Stars: {totalStars}
      </p>

      {/* Roger (Male Adventurer) Section */}
      <div className="w-full max-w-6xl overflow-hidden">
        <h2 className="text-white text-xl font-semibold mt-12">
          ⚔️ Darius
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-4 mt-4 h-[500px] overflow-y-auto p-2 overflow-x-hidden">
          {maleAdventurerPoses.map((pose, index) => {
            const unlocked = totalStars >= pose.starsRequired;

            return (
              <div
                key={index}
                className="relative w-32 h-32 flex items-center justify-center bg-gray-300 rounded-lg transition-all group"
              >
                <img
                  src={`/maleAdventurer/character_maleAdventurer_${pose.name}.png`}
                  alt={`Roger Pose ${pose.name}`}
                  className={`w-full h-full object-contain rounded-lg ${
                    unlocked ? "opacity-100" : "opacity-70 blur-sm"
                  }`}
                />
                {!unlocked && (
                  <>
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 rounded-lg">
                      <Lock className="w-10 h-10 text-white" />
                    </div>
                    {/* Tooltip for locked character */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 text-center bg-white/30 backdrop-blur-md text-white text-sm px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity border border-white/20">
                      ⭐ {pose.starsRequired} Stars Required
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Delia (Female Adventurer) Section */}
      <div className="w-full max-w-6xl overflow-hidden">
        <h2 className="text-white text-xl font-semibold mt-12">
          👑 Selene
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-4 mt-4 h-[500px] overflow-y-auto p-2 overflow-x-hidden">
          {femaleAdventurerPoses.map((pose, index) => {
            const unlocked = totalStars >= pose.starsRequired;

            return (
              <div
                key={index}
                className="relative w-32 h-32 flex items-center justify-center bg-gray-300 rounded-lg transition-all group"
              >
                <img
                  src={`/femaleAdventurer/character_femaleAdventurer_${pose.name}.png`}
                  alt={`Delia Pose ${pose.name}`}
                  className={`w-full h-full object-contain rounded-lg ${
                    unlocked ? "opacity-100" : "opacity-70 blur-sm"
                  }`}
                />
                {!unlocked && (
                  <>
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 rounded-lg">
                      <Lock className="w-10 h-10 text-white" />
                    </div>
                    {/* Tooltip for locked character */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 text-center bg-white/30 backdrop-blur-md text-white text-sm px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity border border-white/20">
                      ⭐ {pose.starsRequired} Stars Required
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Male (Male Character) Section */}
      <div className="w-full max-w-6xl overflow-hidden">
        <h2 className="text-white text-xl font-semibold mt-12">
          👨🏾 Leon
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-4 mt-4 h-[500px] overflow-y-auto p-2 overflow-x-hidden">
          {malePoses.map((pose, index) => {
            const unlocked = totalStars >= pose.starsRequired;

            return (
              <div
                key={index}
                className="relative w-32 h-32 flex items-center justify-center bg-gray-300 rounded-lg transition-all group"
              >
                <img
                  src={`/maleCharacter/character_malePerson_${pose.name}.png`}
                  alt={`Male Pose ${pose.name}`}
                  className={`w-full h-full object-contain rounded-lg ${
                    unlocked ? "opacity-100" : "opacity-70 blur-sm"
                  }`}
                />
                {!unlocked && (
                  <>
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 rounded-lg">
                      <Lock className="w-10 h-10 text-white" />
                    </div>
                    {/* Tooltip for locked character */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 text-center bg-white/30 backdrop-blur-md text-white text-sm px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity border border-white/20">
                      ⭐ {pose.starsRequired} Stars Required
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Female (Female Character) Section */}
      <div className="w-full max-w-6xl overflow-hidden">
        <h2 className="text-white text-xl font-semibold mt-12">
          👩🏾 Nova
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-4 mt-4 h-[500px] overflow-y-auto p-2 overflow-x-hidden">
          {femalePoses.map((pose, index) => {
            const unlocked = totalStars >= pose.starsRequired;

            return (
              <div
                key={index}
                className="relative w-32 h-32 flex items-center justify-center bg-gray-300 rounded-lg transition-all group"
              >
                <img
                  src={`/femaleCharacter/character_femalePerson_${pose.name}.png`}
                  alt={`Female Pose ${pose.name}`}
                  className={`w-full h-full object-contain rounded-lg ${
                    unlocked ? "opacity-100" : "opacity-70 blur-sm"
                  }`}
                />
                {!unlocked && (
                  <>
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 rounded-lg">
                      <Lock className="w-10 h-10 text-white" />
                    </div>
                    {/* Tooltip for locked character */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 text-center bg-white/30 backdrop-blur-md text-white text-sm px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity border border-white/20">
                      ⭐ {pose.starsRequired} Stars Required
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Robot (Robot Character) Section */}
      <div className="w-full max-w-6xl overflow-hidden">
        <h2 className="text-white text-xl font-semibold mt-12">
          🤖 Omni
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-4 mt-4 h-[500px] overflow-y-auto p-2 overflow-x-hidden">
          {robotPoses.map((pose, index) => {
            const unlocked = totalStars >= pose.starsRequired;

            return (
              <div
                key={index}
                className="relative w-32 h-32 flex items-center justify-center bg-gray-300 rounded-lg transition-all group"
              >
                <img
                  src={`/robotCharacter/character_robot_${pose.name}.png`}
                  alt={`Robot Pose ${pose.name}`}
                  className={`w-full h-full object-contain rounded-lg ${
                    unlocked ? "opacity-100" : "opacity-70 blur-sm"
                  }`}
                />
                {!unlocked && (
                  <>
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 rounded-lg">
                      <Lock className="w-10 h-10 text-white" />
                    </div>
                    {/* Tooltip for locked character */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 text-center bg-white/30 backdrop-blur-md text-white text-sm px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity border border-white/20">
                      ⭐ {pose.starsRequired} Stars Required
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Zombie (Zombie Character) Section */}
      <div className="w-full max-w-6xl overflow-hidden">
        <h2 className="text-white text-xl font-semibold mt-12">
          🧟 Rotjaw
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-4 mt-4 h-[500px] overflow-y-auto p-2 overflow-x-hidden">
          {zombiePoses.map((pose, index) => {
            const unlocked = totalStars >= pose.starsRequired;

            return (
              <div
                key={index}
                className="relative w-32 h-32 flex items-center justify-center bg-gray-300 rounded-lg transition-all group"
              >
                <img
                  src={`/zombieCharacter/character_zombie_${pose.name}.png`}
                  alt={`Zombie Pose ${pose.name}`}
                  className={`w-full h-full object-contain rounded-lg ${
                    unlocked ? "opacity-100" : "opacity-70 blur-sm"
                  }`}
                />
                {!unlocked && (
                  <>
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 rounded-lg">
                      <Lock className="w-10 h-10 text-white" />
                    </div>
                    {/* Tooltip for locked character */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 text-center bg-white/30 backdrop-blur-md text-white text-sm px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity border border-white/20">
                      ⭐ {pose.starsRequired} Stars Required
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Achievement;
