import { useState, useEffect } from "react";

const MaleAdventurerAnimatedCharacter = () => {
  const [characterFrame, setCharacterFrame] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCharacterFrame((prevFrame) => (prevFrame + 1) % 9);
    }, 500); // Switch frame every 500ms

    return () => clearInterval(interval);
  }, []);

  // Array of character animation frames
  const characterFrames = [
    "/maleAdventurer/character_maleAdventurer_cheer0.png",
    "/maleAdventurer/character_maleAdventurer_cheer1.png",
    "/maleAdventurer/character_maleAdventurer_idle.png",
    "/maleAdventurer/character_maleAdventurer_jump.png",
    "/maleAdventurer/character_maleAdventurer_fall.png",
    "/maleAdventurer/character_maleAdventurer_duck.png",
    "/maleAdventurer/character_maleAdventurer_hit.png",
    "/maleAdventurer/character_maleAdventurer_climb0.png",
    "/maleAdventurer/character_maleAdventurer_climb1.png",
  ];

  return (
      <img
        src={characterFrames[characterFrame]}
        alt="Animated Character"
        className="w-50 h-50 transition-transform transform scale-100"
      />
  );
};

export default MaleAdventurerAnimatedCharacter;
