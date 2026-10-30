"use client";

import React, { useState } from "react";
import { CheckCircle2, QrCode } from "lucide-react";
import { toast } from "@/lib/toast";

import { ButtonLink, Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/sessions/[id]/verify)
import { findCustomer, findSession } from "@/lib/mock/trainer";

export function TrainerSessionVerify() {
  const id = useId();
  const s = findSession(id);
  const c = findCustomer(s.customerId);
  const [done, setDone] = useState(false);

  return (
    <OPage
      area="trainer"
      title="Verify Session Completion"
      parent={{ label: "Training Schedule", to: "/trainer/calendar" }}
      description={`${c.name} · ${formatDate(s.date)} ${s.start}–${s.end}`}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Verification Method">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/30 p-8 text-center">
            <QrCode className="size-36 text-white" />
            <p className="mt-4 font-bold text-white text-sm">
              Session Verification QR Code
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Client {c.name} scans this QR code in the OmniGym app to confirm attendance.
            </p>
          </div>
        </Panel>

        <Panel title="Session Information">
          {done ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="mx-auto size-12 text-emerald-400" />
              <p className="font-bold text-white text-base">
                Session Completed & Verified
              </p>
              <p className="text-xs text-zinc-400">
                Session has been recorded. Client has{" "}
                {c.sessionsTotal - c.sessionsDone - 1} sessions remaining.
              </p>
              <div className="pt-4 flex justify-center gap-2">
                <ButtonLink
                  to="/trainer/sessions/$id/feedback"
                  params={{ id: s.id }}
                >
                  Provide Session Feedback
                </ButtonLink>
                <ButtonLink variant="outline" to="/trainer/calendar">
                  Back to Schedule
                </ButtonLink>
              </div>
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                setDone(true);
                toast.success("Session completion verified successfully.");
              }}
            >
              <div className="space-y-2">
                {[
                  "Client attended the session in full",
                  "Completed primary exercises in the workout plan",
                  "No injuries or adverse incidents occurred",
                ].map((t) => (
                  <label
                    key={t}
                    className="flex items-start gap-3 text-xs text-zinc-300"
                  >
                    <Checkbox defaultChecked /> {t}
                  </label>
                ))}
              </div>
              <Field label="Actual Duration (minutes)">
                <Input type="number" defaultValue={60} />
              </Field>
              <Field label="Trainer Notes">
                <Textarea
                  rows={3}
                  placeholder="Optional notes regarding the training session"
                />
              </Field>
              <div className="flex gap-2">
                <ButtonLink variant="outline" to="/trainer/calendar">
                  Skip for Now
                </ButtonLink>
                <Button type="submit">Verify Completion</Button>
              </div>
            </form>
          )}
        </Panel>
      </div>
    </OPage>
  );
}
