"use client";

import { ExerciseList, PageHeader } from "../ui";

/** Exercise library: search and filter by muscle group. */
export default function ExerciseLibrary() {
  return (
    <div className="pb-10">
      <PageHeader title="Exercise library" back="/app/training" />
      <ExerciseList hrefFor={(id) => `/app/training/exercises/${id}`} />
    </div>
  );
}
