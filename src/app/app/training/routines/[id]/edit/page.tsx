"use client";

import { useParams } from "next/navigation";
import { useDemoState } from "@/lib/store/demo-store";
import { PageHeader } from "../../../ui";
import { RoutineBuilder } from "../../../RoutineBuilder";

export default function EditRoutine() {
  const { id } = useParams<{ id: string }>();
  const state = useDemoState();
  if (!state) return null;
  const routine = state.routines.find((r) => r.id === id && r.source === "member");
  if (!routine) return <PageHeader title="Routine not found" back="/app/training" />;
  return <RoutineBuilder key={routine.id} routine={routine} />;
}
