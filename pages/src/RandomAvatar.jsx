import { useMemo } from "react";

const RandomAvatar = () => {
  const randomAvatar = useMemo(() => {
    const randomNum = Math.floor(Math.random() * 21) + 1;
    return `/avatars/Avatar${String(randomNum).padStart(2, "0")}.svg`;
  }, []);

  return <img src={randomAvatar} alt="Random Avatar" className="w-32 h-32 rounded-full object-cover bg-gray-400" />;
};

export default RandomAvatar;
