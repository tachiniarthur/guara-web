import type { GoalStatus } from "../goals-screen";

export type GoalTone = "folha" | "arara" | "tucano";

export const GOAL_STATUS_TONES: Record<GoalStatus, GoalTone> = {
  achieved: "folha",
  in_progress: "arara",
  overdue: "tucano",
};
