"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "@/components/shared/Toaster";
import { setPTStatus } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { coachPTRequests, coachUpcomingPT, currentCoachId } from "@/lib/store/coach";
import { reviewLog } from "@/lib/store/training-actions";
import { logsToReview } from "@/lib/store/training-selectors";
import { durationMin, formatVolume, volume } from "@/lib/training";
import { cn, formatTime, timeAgo } from "@/lib/utils";
import type { DemoState, WorkoutLog } from "@/types";
import { Avatar, Chip, Empty, Loading, PageHeader, SectionLabel, Sheet, btnPrimary, btnSmall, fmtDay, inputLight } from "@/app/app/ui";

const QUICK = ["Great session, keep it up!", "Add 2.5 kg next time if form stays solid.", "Keep rest times consistent.", "Nice PR! Let's hold this load next week."];

/** Requests: PT session requests to accept or decline, and shared workouts to review. */
export default function CoachRequests() {
  const state = useDemoState();
  const [logId, setLogId] = useState<string | null>(null);
  if (!state) return <Loading />;

  const requests = coachPTRequests(state);
  const upcoming = coachUpcomingPT(state).slice(0, 8);
  const reviews = logsToReview(state, currentCoachId(state));
  const name = (id: string) => { const m = state.members.find((x) => x.id === id); return m ? `${m.firstName} ${m.lastName}` : "Member"; };

  return (
    <div className="pb-10">
      <PageHeader title="Requests" />

      <SectionLabel>Personal training requests</SectionLabel>
      {requests.length === 0 ? <Empty>No new requests. Members request sessions from their app.</Empty> : (
        <ul className="mx-5 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-white">
          {requests.map((r) => (
            <li key={r.id} className="px-4 py-3">
              <div className="flex items-center gap-3">
                <Avatar name={name(r.memberId)} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-graphite">{name(r.memberId)}</p>
                  <p className="truncate text-xs text-slate">{fmtDay(r.startsAt)} · {formatTime(r.startsAt)} · {r.focus}</p>
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button className={cn(btnSmall, "min-h-10 border border-hairline bg-white text-graphite")} onClick={() => { setPTStatus(r.id, "cancelled"); toast("Request declined.", "info"); }}>Decline</button>
                <button className={cn(btnSmall, "min-h-10 bg-blue-600 text-white")} onClick={() => { setPTStatus(r.id, "confirmed"); toast(`Confirmed with ${name(r.memberId).split(" ")[0]}.`); }}>Accept</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <SectionLabel>Workouts to review</SectionLabel>
      {reviews.length === 0 ? <Empty>All shared workouts are reviewed.</Empty> : (
        <ul className="mx-5 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-white">
          {reviews.slice(0, 8).map((l) => (
            <li key={l.id}>
              <button onClick={() => setLogId(l.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-paper/70">
                <Avatar name={name(l.memberId)} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-graphite">{name(l.memberId)} · {l.name}</span>
                  <span className="block truncate text-xs text-slate">{timeAgo(l.startedAt)} · {durationMin(l)} min · {formatVolume(volume(l))}</span>
                </span>
                <span className="shrink-0 text-sm font-medium text-blue-600">Review</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <SectionLabel>Upcoming PT sessions</SectionLabel>
      {upcoming.length === 0 ? <Empty>No confirmed sessions coming up.</Empty> : (
        <ul className="mx-5 divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-white">
          {upcoming.map((b) => (
            <li key={b.id}>
              <Link href={`/coach/clients/${b.memberId}`} className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-paper/70">
                <span className="min-w-0 truncate font-medium text-graphite">{name(b.memberId)}</span>
                <span className="shrink-0 text-slate">{fmtDay(b.startsAt)} · {formatTime(b.startsAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <ReviewSheet state={state} log={reviews.find((l) => l.id === logId)} onClose={() => setLogId(null)} />
    </div>
  );
}

function ReviewSheet({ state, log, onClose }: { state: DemoState; log?: WorkoutLog; onClose: () => void }) {
  const [comment, setComment] = useState("");
  const done = log ? log.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0) : 0;
  return (
    <Sheet open={!!log} onClose={onClose} title={log?.name ?? "Workout"}>
      {log && (
        <div className="space-y-4 px-5 pt-4">
          <p className="text-sm text-slate">{fmtDay(log.startedAt)} · {durationMin(log)} min · {done} sets · {formatVolume(volume(log))}{log.prs?.length ? ` · ${log.prs.length} PR` : ""}</p>
          {log.note && <p className="rounded-lg bg-white px-3 py-2 text-sm text-graphite ring-1 ring-inset ring-hairline">“{log.note}”</p>}
          <div className="no-scrollbar -mx-5 flex min-w-0 touch-pan-x gap-2 overflow-x-auto overscroll-x-contain px-5 pb-1">
            {QUICK.map((q) => <Chip key={q} active={comment === q} onClick={() => setComment(q)}>{q}</Chip>)}
          </div>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="Write a comment for the member" className={cn(inputLight, "resize-none")} />
          <button className={cn(btnPrimary, "w-full")} disabled={!comment.trim()} onClick={() => {
            reviewLog(log.id, currentCoachId(state), comment);
            toast("Comment sent. The member sees it in their workout history.");
            setComment("");
            onClose();
          }}>
            Send comment
          </button>
        </div>
      )}
    </Sheet>
  );
}
