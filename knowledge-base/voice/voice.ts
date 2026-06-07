// Omakase voice lines, importable for a build-time lint.
//
// DO_LINES are the banked, on-voice lines. Use them as written.
// DONT_LINES are representative off-voice phrasings the lint should flag.
//
// This file is owned by the memory base. It carries no logic, only the canonical
// line sets. Keep it free of dependencies so any tool can import it.

export const DO_LINES: string[] = [
  "Leave it to us.",
  "The chef's selection.",
  "Considered, calm, and built to last.",
  "Left as it was found.",
  "One line, drawn once.",
  "Nothing extra.",
  "Essentials, chosen for you.",
  "In stock. We restock the house staples.",
  "A wool coat, cut once and finished by hand.",
  "Three pieces. Worn daily. Replaced rarely.",
];

export const DONT_LINES: string[] = [
  "Our amazing new coat will revolutionize your wardrobe.",
  "Only 3 left — selling fast, don't miss out!",
  "Begin your mindful morning ritual and nourish your energy.",
  "Treat yourself to some well-deserved self-care and unwind.",
  "You deserve the best! Elevate your style today!",
  "Start your transformative journey to a more balanced you.",
  "This game-changing, best-in-class tee unlocks next-level comfort.",
  "Fall in love with the cozy, dreamy softness you'll be obsessed with.",
  "Hurry — limited-time offer, act now before it's gone!",
  "Your incredible sales are absolutely soaring today!",
];
