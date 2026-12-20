import type { Exercise, MuscleGroup, RoutineExercise } from "@/types";

/**
 * Exercise library (sample content for the demo). Shared by the member app
 * (library, routine builder, workout logger) and the dashboard (plan builder).
 */
export const exercises: Exercise[] = [
  // Legs & glutes
  { id: "ex-back-squat", name: "Back squat", muscle: "Legs", secondary: ["Glutes", "Core"], equipment: "Barbell", kind: "weight", cues: ["Brace before you descend", "Knees track over toes", "Drive up through the whole foot"] },
  { id: "ex-goblet-squat", name: "Goblet squat", muscle: "Legs", secondary: ["Glutes"], equipment: "Dumbbell", kind: "weight", cues: ["Hold the weight at chest height", "Sit between your heels", "Keep the chest tall"] },
  { id: "ex-rdl", name: "Romanian deadlift", muscle: "Glutes", secondary: ["Legs", "Back"], equipment: "Barbell", kind: "weight", cues: ["Soft knees, hinge at the hips", "Bar stays close to the legs", "Stop when the hips stop moving"] },
  { id: "ex-deadlift", name: "Deadlift", muscle: "Back", secondary: ["Glutes", "Legs"], equipment: "Barbell", kind: "weight", cues: ["Bar over mid-foot", "Pull the slack out first", "Push the floor away"] },
  { id: "ex-hip-thrust", name: "Hip thrust", muscle: "Glutes", equipment: "Barbell", kind: "weight", cues: ["Chin tucked, ribs down", "Full hip extension at the top", "Pause for one second"] },
  { id: "ex-lunge", name: "Walking lunges", muscle: "Legs", secondary: ["Glutes"], equipment: "Dumbbell", kind: "weight", cues: ["Long, controlled steps", "Back knee lightly touches", "Reps are per leg"] },
  { id: "ex-leg-press", name: "Leg press", muscle: "Legs", equipment: "Machine", kind: "weight", cues: ["Feet shoulder-width", "Lower until hips start to curl", "Do not lock the knees"] },
  { id: "ex-leg-curl", name: "Lying leg curl", muscle: "Legs", equipment: "Machine", kind: "weight", cues: ["Hips pressed into the pad", "Squeeze at the top", "Slow on the way down"] },
  // Chest & shoulders
  { id: "ex-bench", name: "Bench press", muscle: "Chest", secondary: ["Arms", "Shoulders"], equipment: "Barbell", kind: "weight", cues: ["Shoulder blades pinned back", "Touch the lower chest", "Press back and up"] },
  { id: "ex-incline-db", name: "Incline dumbbell press", muscle: "Chest", secondary: ["Shoulders"], equipment: "Dumbbell", kind: "weight", cues: ["Bench at 30 degrees", "Elbows slightly tucked", "Weight shown is per dumbbell"] },
  { id: "ex-push-up", name: "Push-up", muscle: "Chest", secondary: ["Arms", "Core"], equipment: "Bodyweight", kind: "bodyweight", cues: ["Body in one straight line", "Chest to the floor", "Elbows at 45 degrees"] },
  { id: "ex-ohp", name: "Overhead press", muscle: "Shoulders", secondary: ["Arms"], equipment: "Barbell", kind: "weight", cues: ["Squeeze glutes and brace", "Head through at the top", "Bar path stays vertical"] },
  { id: "ex-lateral-raise", name: "Lateral raise", muscle: "Shoulders", equipment: "Dumbbell", kind: "weight", cues: ["Lead with the elbows", "Stop at shoulder height", "Control the lowering"] },
  // Back & arms
  { id: "ex-lat-pulldown", name: "Lat pulldown", muscle: "Back", secondary: ["Arms"], equipment: "Cable", kind: "weight", cues: ["Pull the bar to the upper chest", "Elbows down and back", "Full stretch at the top"] },
  { id: "ex-seated-row", name: "Seated cable row", muscle: "Back", equipment: "Cable", kind: "weight", cues: ["Chest up, neutral spine", "Pull to the belly button", "Squeeze the shoulder blades"] },
  { id: "ex-pull-up", name: "Pull-up", muscle: "Back", secondary: ["Arms"], equipment: "Bodyweight", kind: "bodyweight", cues: ["Start from a dead hang", "Chin over the bar", "Add weight only when 10 reps are easy"] },
  { id: "ex-db-row", name: "One-arm dumbbell row", muscle: "Back", equipment: "Dumbbell", kind: "weight", cues: ["Flat back, hips square", "Row towards the hip", "Reps are per arm"] },
  { id: "ex-curl", name: "Dumbbell curl", muscle: "Arms", equipment: "Dumbbell", kind: "weight", cues: ["Elbows pinned to the sides", "No swinging", "Weight shown is per dumbbell"] },
  { id: "ex-triceps", name: "Cable triceps pushdown", muscle: "Arms", equipment: "Cable", kind: "weight", cues: ["Elbows stay still", "Lock out fully", "Slow return"] },
  // Core & conditioning
  { id: "ex-plank", name: "Plank", muscle: "Core", equipment: "Bodyweight", kind: "time", cues: ["Elbows under shoulders", "Squeeze glutes, ribs down", "Breathe steadily"] },
  { id: "ex-cable-crunch", name: "Cable crunch", muscle: "Core", equipment: "Cable", kind: "weight", cues: ["Hips stay still", "Curl the ribs towards the pelvis", "Exhale as you crunch"] },
  { id: "ex-hanging-knee", name: "Hanging knee raise", muscle: "Core", equipment: "Bodyweight", kind: "bodyweight", cues: ["No swinging", "Tilt the pelvis up", "Lower slowly"] },
  { id: "ex-kb-swing", name: "Kettlebell swing", muscle: "Full body", secondary: ["Glutes", "Back"], equipment: "Kettlebell", kind: "weight", cues: ["Hinge, do not squat", "Snap the hips forward", "Bell floats to chest height"] },
  { id: "ex-row-erg", name: "Row machine", muscle: "Cardio", equipment: "Machine", kind: "time", cues: ["Legs, body, arms", "Arms, body, legs on the way back", "Steady stroke rate"] },
];

export const muscleGroups: MuscleGroup[] = ["Legs", "Glutes", "Chest", "Back", "Shoulders", "Arms", "Core", "Full body", "Cardio"];

export const exerciseById = (id: string) => exercises.find((e) => e.id === id);

/** Illustrative photo per muscle group (stock images, labelled in the UI). */
export const musclePhoto: Record<MuscleGroup, string> = {
  Legs: "/images/class-barbell.jpg",
  Glutes: "/images/member-lift.jpg",
  Chest: "/images/facility-dumbbells.jpg",
  Back: "/images/strength-back.jpg",
  Shoulders: "/images/trainer-4.jpg",
  Arms: "/images/trainer-1.jpg",
  Core: "/images/class-mobility.jpg",
  "Full body": "/images/class-ropes.jpg",
  Cardio: "/images/facility-cardio.jpg",
};

const rx = (exerciseId: string, sets: number, reps: string, restSec = 90): RoutineExercise => ({ exerciseId, sets, reps, restSec });

/** Routine templates trainers can start from in the dashboard plan builder. */
export const routineTemplates: { id: string; name: string; focus: string; exercises: RoutineExercise[] }[] = [
  { id: "tpl-lower", name: "Lower body", focus: "Strength", exercises: [rx("ex-back-squat", 4, "8", 120), rx("ex-rdl", 3, "10", 90), rx("ex-lunge", 3, "12", 60), rx("ex-hip-thrust", 3, "12", 90)] },
  { id: "tpl-upper", name: "Upper body", focus: "Hypertrophy", exercises: [rx("ex-incline-db", 4, "10", 90), rx("ex-lat-pulldown", 4, "10", 90), rx("ex-seated-row", 3, "12", 75), rx("ex-lateral-raise", 3, "15", 45)] },
  { id: "tpl-core", name: "Core & conditioning", focus: "Conditioning", exercises: [rx("ex-plank", 3, "45", 45), rx("ex-kb-swing", 4, "15", 60), rx("ex-cable-crunch", 3, "15", 45), rx("ex-row-erg", 1, "600", 0)] },
  { id: "tpl-full", name: "Full body", focus: "General fitness", exercises: [rx("ex-goblet-squat", 3, "12", 75), rx("ex-push-up", 3, "10", 60), rx("ex-db-row", 3, "10", 60), rx("ex-kb-swing", 3, "15", 60), rx("ex-plank", 2, "40", 45)] },
  { id: "tpl-push-pull", name: "Push & pull", focus: "Strength", exercises: [rx("ex-bench", 4, "6", 150), rx("ex-pull-up", 4, "6", 120), rx("ex-ohp", 3, "8", 90), rx("ex-db-row", 3, "10", 75), rx("ex-triceps", 3, "12", 45)] },
];
