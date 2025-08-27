import { useState, useEffect } from "react";

const FemaleAdventurerAnimatedCharacter = () => {
  const [characterFrame, setCharacterFrame] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCharacterFrame((prevFrame) => (prevFrame + 1) % 9);
    }, 500); // Switch frame every 500ms

    return () => clearInterval(interval);
  }, []);

  // Array of character animation frames
  const characterFrames = [
    "/femaleAdventurer/character_femaleAdventurer_cheer0.png",
    "/femaleAdventurer/character_femaleAdventurer_cheer1.png",
    "/femaleAdventurer/character_femaleAdventurer_idle.png",
    "/femaleAdventurer/character_femaleAdventurer_jump.png",
    "/femaleAdventurer/character_femaleAdventurer_fall.png",
    "/femaleAdventurer/character_femaleAdventurer_duck.png",
    "/femaleAdventurer/character_femaleAdventurer_hit.png",
    "/femaleAdventurer/character_femaleAdventurer_climb0.png",
    "/femaleAdventurer/character_femaleAdventurer_climb1.png",
  ];

  return (
      <img
        src={characterFrames[characterFrame]}
        alt="Animated Character"
        className="w-50 h-50 transition-transform transform scale-100"
      />
  );
};

export default FemaleAdventurerAnimatedCharacter;
