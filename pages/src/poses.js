export const maleAdventurerPoses = [
  { name: "attack0", starsRequired: 4 },
  { name: "attack1", starsRequired: 8 },
  { name: "attack2", starsRequired: 12 },
  { name: "attackKick", starsRequired: 16 },
  { name: "back", starsRequired: 20 },
  { name: "cheer0", starsRequired: 24 },
  { name: "cheer1", starsRequired: 28 },
  { name: "climb0", starsRequired: 32 },
  { name: "climb1", starsRequired: 36 },
  { name: "down", starsRequired: 40 },
  { name: "drag", starsRequired: 44 },
  { name: "duck", starsRequired: 48 },
  { name: "fall", starsRequired: 52 },
  { name: "fallDown", starsRequired: 56 },
  { name: "hang", starsRequired: 60 },
  { name: "hit", starsRequired: 64 },
  { name: "hold", starsRequired: 68 },
  { name: "hurt", starsRequired: 72 },
  { name: "idle", starsRequired: 76 },
  { name: "interact", starsRequired: 80 },
  { name: "jump", starsRequired: 84 },
  { name: "kick", starsRequired: 88 },
  { name: "rope", starsRequired: 92 },
  { name: "run0", starsRequired: 96 },
  { name: "run1", starsRequired: 100 },
  { name: "run2", starsRequired: 104 },
  { name: "shoveBack", starsRequired: 108 },
  { name: "side", starsRequired: 112 },
  { name: "slide", starsRequired: 116 },
  { name: "switch0", starsRequired: 120 },
  { name: "switch1", starsRequired: 124 },
  { name: "talk", starsRequired: 128 },
  { name: "think", starsRequired: 132 },
  { name: "walk0", starsRequired: 136 },
  { name: "walk1", starsRequired: 140 },
  { name: "walk2", starsRequired: 144 },
  { name: "walk3", starsRequired: 148 },
  { name: "walk4", starsRequired: 152 },
  { name: "walk5", starsRequired: 156 },
  { name: "walk6", starsRequired: 160 },
  { name: "walk7", starsRequired: 164 },
  { name: "wide", starsRequired: 168 },
];

export const femaleAdventurerPoses = maleAdventurerPoses.map((pose) => ({
  name: pose.name,
  starsRequired: pose.starsRequired,
}));

export const femalePoses = maleAdventurerPoses.map((pose) => ({
  name: pose.name,
  starsRequired: pose.starsRequired,
}));

export const malePoses = maleAdventurerPoses.map((pose) => ({
  name: pose.name,
  starsRequired: pose.starsRequired,
}));

export const robotPoses = maleAdventurerPoses.map((pose) => ({
  name: pose.name,
  starsRequired: pose.starsRequired,
}));

export const zombiePoses = maleAdventurerPoses.map((pose) => ({
  name: pose.name,
  starsRequired: pose.starsRequired,
}));
