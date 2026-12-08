import { CEFRLevel, Story } from "../types/learning";
import { STORIES_A1_PART1 } from "./storiesA1Part1";
import { STORIES_A1_PART2 } from "./storiesA1Part2";
import { STORIES_A2 } from "./storiesA2";
import { STORIES_B1_B2 } from "./storiesB1B2";
import { STORIES_C1_C2 } from "./storiesC1C2";

export const ALL_STORIES: Story[] = [
  ...STORIES_A1_PART1,
  ...STORIES_A1_PART2,
  ...STORIES_A2,
  ...STORIES_B1_B2,
  ...STORIES_C1_C2,
];

export function getStoriesByLevel(level: CEFRLevel): Story[] {
  return ALL_STORIES.filter((s) => s.level === level).sort((a, b) => a.number - b.number);
}

export function getStoryById(id: string): Story | undefined {
  return ALL_STORIES.find((s) => s.id === id);
}
