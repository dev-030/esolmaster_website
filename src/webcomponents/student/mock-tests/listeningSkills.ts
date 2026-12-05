import type { MockLevel } from "@/api/mock-test/api";

// ESOL Master listening criteria (teacher's spec, Nov 2026). Learners see the wording, tutors also see the code.
export const LISTENING_SKILLS: Record<MockLevel, { code: string; skill: string }[]> = {
  ENTRY1: [
    { code: "E1.LG", skill: "Understand what a short spoken message is about" },
    { code: "E1.LD", skill: "Pick out key facts such as days, times, prices and names" },
    { code: "E1.LF", skill: "Follow simple directions and instructions" },
    { code: "E1.LL", skill: "Understand common words and phrases in clear speech" },
  ],
  ENTRY2: [
    { code: "E2.LG", skill: "Understand the main point of short messages and announcements" },
    { code: "E2.LD", skill: "Pick out specific information, including numbers, dates and names" },
    { code: "E2.LF", skill: "Follow straightforward instructions, advice and arrangements" },
    { code: "E2.LL", skill: "Understand familiar words and phrases in everyday situations" },
  ],
  ENTRY3: [
    { code: "E3.LG", skill: "Identify the purpose and main points of announcements and conversations" },
    { code: "E3.LD", skill: "Pick out the detail you need and ignore what you don't" },
    { code: "E3.LF", skill: "Follow plans, arrangements and what happens if something changes" },
    { code: "E3.LI", skill: "Work out meaning that is suggested but not said directly" },
    { code: "E3.LL", skill: "Understand common phrases and expressions in context" },
  ],
  LEVEL1: [
    { code: "L1.LG", skill: "Identify the topic, purpose and outcome of talks and discussions" },
    { code: "L1.LD", skill: "Pick out precise detail and reject distractors" },
    { code: "L1.LI", skill: "Work out what speakers mean but don't say directly" },
    { code: "L1.LE", skill: "Identify speakers' opinions, attitudes and advice" },
    { code: "L1.LL", skill: "Understand everyday and workplace vocabulary in context" },
  ],
  LEVEL2: [
    { code: "L2.LG", skill: "Identify the main topic and how ideas develop in extended talk" },
    { code: "L2.LD", skill: "Follow detailed information in complex explanations" },
    { code: "L2.LI", skill: "Recognise implications and underlying reasons" },
    { code: "L2.LE1", skill: "Identify and compare different speakers' viewpoints" },
    { code: "L2.LE2", skill: "Recognise where speakers agree and disagree" },
    { code: "L2.LL", skill: "Understand formal and nuanced language" },
  ],
};

export const listeningSkillWording = (code?: string) =>
  code ? Object.values(LISTENING_SKILLS).flat().find((item) => item.code === code)?.skill : undefined;

// Entry 1-2 recordings play three times, Entry 3 and above twice; learners always get 30 seconds to read first.
export const defaultPlays = (level: MockLevel) => (level === "ENTRY1" || level === "ENTRY2" ? 3 : 2);
// The owner chose to start the recording as soon as the task opens; a teacher can still set reading time per section.
export const DEFAULT_READ_SECONDS = 0;

/** "Name: words" lines (or inline turns) become a two-voice dialogue; anything else is one speaker. */
export const parseDialogue = (script: string) => {
  const turns = script
    .replace(/\s+(?=[A-Z][A-Za-z]{1,20}: )/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^([A-Z][A-Za-z]{1,20}):\s+(.+)$/);
      return match ? { speaker: match[1], text: match[2] } : { speaker: "", text: line };
    });
  const speakers = [...new Set(turns.map((turn) => turn.speaker).filter(Boolean))];
  return speakers.length >= 2 && turns.every((turn) => turn.speaker) ? { speakers, turns } : null;
};
