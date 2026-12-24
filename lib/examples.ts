/** Prompts an empty panel offers. Choosing one only fills the form. */
export const EXAMPLE_PROMPTS = {
  // Each prompt describes the stock photo shown with it (lib/media.json).
  image: [
    { shot: "idea-marketing", prompt: "A square bottle of amber perfume with a black cap on a glossy white surface, studio product photo" },
    { shot: "idea-cinema", prompt: "An empty tram platform at night, a yellow safety strip leading into the dark, 35mm film still" },
    { shot: "move-crash-zoom", prompt: "Close-up of an eagle owl with bright orange eyes, sharp feather detail, wildlife photo" },
  ],
  audio: [
    "Every story starts with a single frame. This one starts at dusk.",
    "Welcome back. Today we are building something small, and building it well.",
    "Fresh from the oven at seven. Come by before the line does.",
  ],
  cinema: [
    "A night train pulls into an empty station and one passenger steps off",
    "A detective studies a photograph under a desk lamp",
    "A child releases a paper lantern over a quiet lake",
  ],
  lipsync: [
    "Hi, I'm glad you're here. Let me show you around.",
    "I have one thing to tell you, and you will want to sit down.",
    "Three, two, one. We are live.",
  ],
  marketing: [
    "The bottle on wet stone in morning light, slow and premium",
    "Someone unpacks it at their kitchen table and smiles",
    "Fast cuts around the product, bright colours, big finish",
  ],
} as const
