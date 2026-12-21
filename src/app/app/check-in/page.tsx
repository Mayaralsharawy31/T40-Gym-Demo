"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ScanLine } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { toast } from "@/components/shared/Toaster";
import { checkIn } from "@/lib/store/actions";
import { useDemoState } from "@/lib/store/demo-store";
import { currentMember, isSameDay, planById } from "@/lib/store/selectors";
import { cn, formatDate, formatTime } from "@/lib/utils";
import { Group, Loading, PageHeader, SectionLabel, btnPrimary, fmtDay } from "../ui";

/** Simple deterministic hash → pseudo-random bits for the demo QR pattern. */
function bits(seed: string, n: number) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return Array.from({ length: n }, () => {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
    return (h >>> 0) % 100 < 48;
  });
}

/** A QR-style code drawn as SVG. Simulated: it encodes nothing real. */
function DemoQR({ seed }: { seed: string }) {
  const N = 25;
  const on = useMemo(() => bits(seed, N * N), [seed]);
  const finder = (x: number, y: number) => {
    for (const [fx, fy] of [[0, 0], [N - 7, 0], [0, N - 7]]) {
      const dx = x - fx, dy = y - fy;
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) {
        const edge = dx === 0 || dx === 6 || dy === 0 || dy === 6;
        const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
        return edge || core ? 1 : 0;
      }
      if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) return 0;
    }
    return -1;
  };
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const f = finder(x, y);
    if (f === 1 || (f === -1 && on[y * N + x])) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
  }
  return (
    <svg viewBox={`-2 -2 ${N + 4} ${N + 4}`} className="size-full" shapeRendering="crispEdges" role="img" aria-label="Member check-in QR code (simulated)">
      <rect x="-2" y="-2" width={N + 4} height={N + 4} fill="white" />
      <g fill="#0a0a0c">{cells}</g>
    </svg>
  );
}

/** Digital membership card with a simulated QR check-in. */
export default function CheckInPage() {
  const state = useDemoState();
  const [scanning, setScanning] = useState(false);
  if (!state) return <Loading />;

  const me = currentMember(state)!;
  const plan = planById(state, me.planId);
  const mine = state.checkIns.filter((c) => c.memberId === me.id);
  const today = mine.find((c) => isSameDay(new Date(c.at), new Date()));
  const canEnter = me.status === "active";

  function scan() {
    setScanning(true);
    setTimeout(() => {
      checkIn();
      setScanning(false);
      toast(`Welcome in, ${me.firstName}! Enjoy your session.`);
    }, 1200);
  }

  return (
    <div className="pb-10">
      <PageHeader title="Check in" subtitle="Show this code at the T40 entrance scanner" />

      <div className="mx-5 mt-5 overflow-hidden rounded-2xl bg-ink-900 text-white shadow-[0_18px_40px_-18px_rgb(10_10_12/0.55)]">
        <div className="relative p-5">
          <div className="led-line absolute inset-x-8 top-0 opacity-80" />
          <div className="flex items-start justify-between">
            <Logo size="sm" withTagline />
            <span className="flex items-center gap-1.5 text-xs font-medium capitalize text-white/80">
              <span className={cn("size-1.5 rounded-full", canEnter ? "bg-success" : "bg-warning")} /> {me.status}
            </span>
          </div>
          <div className="relative mx-auto mt-5 aspect-square w-full max-w-[13rem] overflow-hidden rounded-xl bg-white p-2">
            <DemoQR seed={`${me.id}-${new Date().toDateString()}`} />
            {scanning && <div className="absolute inset-x-0 top-0 h-1 animate-[scan_1.2s_ease-in-out] bg-blue-500 shadow-[0_0_12px_2px_rgb(47_107_255/0.7)]" />}
          </div>
          <div className="mt-5 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{me.firstName} {me.lastName}</p>
              <p className="text-xs text-white/60">Member ID · {me.id.toUpperCase()}</p>
            </div>
            <div className="text-right">
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-blue-300">{plan?.name}</p>
              <p className="text-xs text-white/60">Until {formatDate(me.membershipEndsAt, { day: "numeric", month: "short", year: "numeric" })}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 px-5">
        {today ? (
          <p className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="size-4" /> Checked in today at {formatTime(today.at)}
          </p>
        ) : (
          <button onClick={scan} disabled={scanning || !canEnter} className={cn(btnPrimary, "w-full")}>
            <ScanLine className="size-4" /> {scanning ? "Scanning…" : canEnter ? "Simulate scan at the entrance" : "Membership not active"}
          </button>
        )}
        <p className="mt-2 text-center text-xs text-slate">Demo: the code is simulated. Each scan appears live in the dashboard.</p>
      </div>

      <SectionLabel>Recent visits</SectionLabel>
      <Group>
        {mine.slice(0, 6).map((c) => (
          <div key={c.id} className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="text-graphite">{fmtDay(c.at)}</span>
            <span className="text-slate">{formatTime(c.at)} · {c.method === "qr" ? "QR" : "Front desk"}</span>
          </div>
        ))}
      </Group>
    </div>
  );
}
