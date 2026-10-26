"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Send, Star, Upload } from "lucide-react";
import { toast } from "@/lib/toast";

import { Field, Panel } from "@/components/customer/common";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { getTrainerAvatar } from "@/lib/trainer-avatars";

export { Field, Panel };

export type Area = "trainer" | "staff" | "manager" | "admin";
const AREA_ROOT: Record<Area, { label: string; to: string; suffix: string }> = {
  trainer: { label: "Khu vực huấn luyện", to: "/trainer/dashboard", suffix: "Huấn luyện viên" },
  staff: { label: "Quầy lễ tân", to: "/staff/dashboard", suffix: "Nhân viên" },
  manager: { label: "Quản lý phòng tập", to: "/manager/dashboard", suffix: "Quản lý" },
  admin: { label: "Quản trị hệ thống", to: "/admin/dashboard", suffix: "Quản trị" },
};

export function resolveHref(to: string, params?: Record<string, string>): string {
  if (!params) return to;
  let res = to;
  for (const [k, v] of Object.entries(params)) {
    res = res
      .replaceAll(`$${k}`, v)
      .replaceAll(`:${k}`, v)
      .replaceAll(`[${k}]`, v)
      .replaceAll(`{${k}}`, v);
  }
  return res;
}

export function opsMeta(area: Area, title: string, description: string) {
  return {
    title: `${title} — ${AREA_ROOT[area].suffix} OmniGym`,
    description,
  };
}

export function OPage({
  area,
  title,
  description,
  parent,
  actions,
  children,
}: {
  area: Area;
  title: string;
  description?: string;
  parent?: { label: string; to: string };
  actions?: ReactNode;
  children: ReactNode;
}) {
  const root = AREA_ROOT[area];
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={title}
        breadcrumbs={[{ label: root.label, to: root.to }, ...(parent ? [parent] : []), { label: title }]}
        {...(description ? { description } : {})}
        {...(actions ? { actions } : {})}
      />
      {children}
    </div>
  );
}

export function Grid({
  cols = 4,
  children,
  className,
}: {
  cols?: 2 | 3 | 4;
  children: ReactNode;
  className?: string;
}) {
  const c = {
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4",
  }[cols];
  return <div className={cn("grid gap-3 sm:gap-4", c, className)}>{children}</div>;
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-400" aria-label={`${value} sao`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} style={{ width: size, height: size }} className={i <= Math.round(value) ? "fill-current" : "opacity-30"} />
      ))}
    </span>
  );
}

export function Avatar({
  name,
  src,
  className,
}: {
  name: string;
  src?: string | null;
  className?: string;
}) {
  const initials = name
    .split(" ")
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const avatar = src || getTrainerAvatar(name);
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-emerald-500/20 bg-emerald-500/15 text-sm font-bold text-emerald-400",
        className
      )}
    >
      {avatar ? (
        <img src={avatar} alt={`Ảnh đại diện của ${name}`} loading="lazy" className="size-full object-cover" />
      ) : (
        initials
      )}
    </span>
  );
}

export type TimelineItem = { title: string; time: string; description?: string | undefined; tone?: StatusTone };
export function Timeline({ items }: { items: TimelineItem[] }) {
  const dot: Record<StatusTone, string> = {
    success: "bg-emerald-400",
    warning: "bg-amber-400",
    danger: "bg-rose-400",
    info: "bg-cyan-400",
    neutral: "bg-zinc-500",
  };
  return (
    <ol className="relative space-y-5 border-l border-white/[0.08] pl-5">
      {items.map((it, i) => (
        <li key={i} className="relative">
          <span className={cn("absolute top-1.5 -left-[25px] size-2.5 rounded-full ring-4 ring-[#111622]", dot[it.tone ?? "neutral"])} />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-white">{it.title}</p>
            <p className="text-xs text-zinc-400">{it.time}</p>
          </div>
          {it.description ? <p className="mt-1 text-xs text-zinc-400">{it.description}</p> : null}
        </li>
      ))}
    </ol>
  );
}

export function ActivityList({ items }: { items: { text: string; time: string }[] }) {
  return (
    <ul className="divide-y divide-zinc-800/40">
      {items.map((a, i) => (
        <li key={i} className="flex items-start justify-between gap-3 py-3 text-xs sm:text-sm">
          <span className="text-zinc-200">{a.text}</span>
          <span className="shrink-0 text-xs text-zinc-400 font-mono">{a.time}</span>
        </li>
      ))}
    </ul>
  );
}

export function InfoList({
  items,
  cols = 2,
  layout = "grid",
}: {
  items: { label: string; value: ReactNode }[];
  cols?: 1 | 2;
  layout?: "grid" | "list";
}) {
  if (layout === "list") {
    return (
      <dl className="divide-y divide-zinc-800/60 rounded-xl border border-zinc-800/80 bg-zinc-900/40 overflow-hidden">
        {items.map((it) => (
          <div key={it.label} className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
            <dt className="text-xs font-medium text-zinc-400 shrink-0">{it.label}</dt>
            <dd className="text-xs sm:text-sm font-semibold text-white text-right break-words">{it.value}</dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <dl className={cn("grid gap-3", cols === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2")}>
      {items.map((it) => (
        <div key={it.label} className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 min-w-0 overflow-hidden">
          <dt className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">{it.label}</dt>
          <dd className="mt-1 text-sm font-bold text-white break-words">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Khung phản hồi đánh giá. */
export function ReplyPanel({
  existing,
  placeholder = "Viết phản hồi lịch sự, cảm ơn và nêu hướng khắc phục nếu có...",
}: {
  existing?: string | undefined;
  placeholder?: string;
}) {
  const [text, setText] = useState("");
  const [reply, setReply] = useState(existing);
  return (
    <Panel title="Phản hồi">
      {reply ? (
        <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 text-sm text-zinc-200">
          <p className="mb-1 text-xs font-bold text-emerald-400">Phản hồi đã gửi</p>
          {reply}
        </div>
      ) : null}
      <Textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} />
      <div className="mt-3 flex flex-wrap gap-2">
        {["Cảm ơn bạn đã tin tưởng!", "Chúng tôi sẽ cải thiện ngay.", "Hẹn gặp bạn ở buổi tập tới."].map((s) => (
          <Button key={s} size="sm" variant="outline" onClick={() => setText((t) => (t ? `${t} ${s}` : s))}>
            {s}
          </Button>
        ))}
      </div>
      <div className="mt-4 flex justify-end">
        <Button
          onClick={() => {
            if (text.trim().length < 10) return void toast.error("Phản hồi cần tối thiểu 10 ký tự.");
            setReply(text);
            setText("");
            toast.success("Đã gửi phản hồi.");
          }}
        >
          <Send className="size-4" /> Gửi phản hồi
        </Button>
      </div>
    </Panel>
  );
}

/** Nút duyệt / từ chối kèm hộp thoại lý do. */
export function ApprovalActions({
  approveLabel = "Phê duyệt",
  rejectLabel = "Từ chối",
  subject,
  onDone,
}: {
  approveLabel?: string;
  rejectLabel?: string;
  subject: string;
  onDone?: (s: "approved" | "rejected") => void;
}) {
  const [reason, setReason] = useState("");
  const [open, setOpen] = useState<"approve" | "reject" | null>(null);
  return (
    <div className="flex flex-wrap gap-2">
      <Dialog open={open === "reject"} onOpenChange={(o) => setOpen(o ? "reject" : null)}>
        <DialogTrigger asChild>
          <Button variant="outline">{rejectLabel}</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{rejectLabel}</DialogTitle>
            <DialogDescription>Nêu rõ lý do để người liên quan biết cần bổ sung gì cho “{subject}”.</DialogDescription>
          </DialogHeader>
          <Textarea rows={4} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Lý do từ chối..." />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(null)}>
              Huỷ
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (reason.trim().length < 5) return void toast.error("Vui lòng nhập lý do từ chối.");
                setOpen(null);
                onDone?.("rejected");
                toast.success("Đã từ chối và gửi lý do.");
              }}
            >
              Xác nhận từ chối
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={open === "approve"} onOpenChange={(o) => setOpen(o ? "approve" : null)}>
        <DialogTrigger asChild>
          <Button>{approveLabel}</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{approveLabel}</DialogTitle>
            <DialogDescription>Bạn xác nhận {approveLabel.toLowerCase()} “{subject}”? Thao tác sẽ được ghi vào lịch sử.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(null)}>
              Huỷ
            </Button>
            <Button
              onClick={() => {
                setOpen(null);
                onDone?.("approved");
                toast.success("Đã phê duyệt.");
              }}
            >
              Xác nhận
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export type DrawerField = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "file";
  placeholder?: string | undefined;
  defaultValue?: string | undefined;
};

/** Ngăn kéo tạo / chỉnh sửa nhanh. */
export function FormDrawer({
  trigger,
  title,
  description,
  fields,
  submitLabel = "Lưu",
}: {
  trigger: ReactNode;
  title: string;
  description?: string;
  fields: DrawerField[];
  submitLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          {description ? <SheetDescription>{description}</SheetDescription> : null}
        </SheetHeader>
        <form
          className="space-y-4 px-2"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const missing = fields.find((f) => f.type !== "file" && !String(fd.get(f.name) ?? "").trim());
            if (missing) return void toast.error(`Vui lòng nhập “${missing.label}”.`);
            setOpen(false);
            toast.success("Đã lưu thông tin.");
          }}
        >
          {fields.map((f) => (
            <Field key={f.name} label={f.label}>
              {f.type === "textarea" ? (
                <Textarea name={f.name} rows={4} defaultValue={f.defaultValue} placeholder={f.placeholder} />
              ) : f.type === "file" ? (
                <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-zinc-700 p-6 text-center text-xs text-zinc-400 hover:border-emerald-500">
                  <Upload className="size-5 text-emerald-400" />
                  Kéo thả hoặc bấm để chọn tệp (PDF, JPG, PNG, tối đa 5 MB)
                  <input
                    type="file"
                    name={f.name}
                    className="sr-only"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => e.target.files?.[0] && toast.success(`Đã chọn: ${e.target.files[0].name}`)}
                  />
                </label>
              ) : (
                <Input name={f.name} type={f.type ?? "text"} defaultValue={f.defaultValue} placeholder={f.placeholder} />
              )}
            </Field>
          ))}
          <SheetFooter className="px-0">
            <Button type="submit" className="w-full">
              {submitLabel}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export type ChatContact = { id: string; name: string; last: string; unread?: number; online?: boolean };
export type ChatMsg = { from: "me" | "them"; text: string; time: string };
export function ChatView({ contacts, threads }: { contacts: ChatContact[]; threads: Record<string, ChatMsg[]> }) {
  const [active, setActive] = useState(contacts[0]?.id ?? "");
  const [all, setAll] = useState(threads);
  const [text, setText] = useState("");
  const current = contacts.find((c) => c.id === active);
  const send = () => {
    if (!text.trim()) return;
    setAll((t) => ({ ...t, [active]: [...(t[active] ?? []), { from: "me", text, time: "Vừa xong" }] }));
    setText("");
  };
  return (
    <div className="card-surface grid min-h-[560px] overflow-hidden md:grid-cols-[280px_1fr] bg-[#111622] border border-white/[0.08] rounded-xl shadow-xs">
      <aside className="border-b border-white/[0.08] md:border-r md:border-b-0 bg-[#090d14]">
        <ul className="max-h-60 overflow-y-auto md:max-h-none divide-y divide-white/[0.04]">
          {contacts.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => setActive(c.id)}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.04]",
                  c.id === active && "bg-emerald-500/10"
                )}
              >
                <Avatar name={c.name} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-xs font-semibold text-white">
                    {c.name}
                    {c.online ? <span className="size-2 rounded-full bg-emerald-400" /> : null}
                  </span>
                  <span className="block truncate text-[11px] text-zinc-400">{c.last}</span>
                </span>
                {c.unread ? (
                  <span className="rounded-full bg-emerald-500 px-1.5 py-0.2 text-[10px] font-bold text-zinc-950">
                    {c.unread}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      </aside>
      <section className="flex flex-col">
        <header className="border-b border-white/[0.08] px-5 py-3 flex items-center justify-between">
          <div>
            <p className="font-semibold text-sm text-white">{current?.name}</p>
            <p className="text-[11px] text-zinc-400">{current?.online ? "Đang trực tuyến" : "Ngoại tuyến"}</p>
          </div>
        </header>
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {(all[active] ?? []).map((m, i) => (
            <div key={i} className={cn("flex", m.from === "me" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[80%] rounded-xl px-4 py-2.5 text-xs font-medium",
                  m.from === "me"
                    ? "bg-emerald-500 text-zinc-950 font-semibold"
                    : "bg-[#090d14] text-zinc-200 border border-white/[0.08]"
                )}
              >
                {m.text}
                <p className="mt-1 text-[9px] opacity-70 text-right">{m.time}</p>
              </div>
            </div>
          ))}
        </div>
        <form
          className="flex gap-2 border-t border-white/[0.08] p-3 bg-[#090d14]"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Nhập tin nhắn..." />
          <Button type="submit" size="icon" aria-label="Gửi">
            <Send className="size-4" />
          </Button>
        </form>
      </section>
    </div>
  );
}

export type NoticeItem = { id: string; title: string; body: string; time: string; read: boolean; type: string };
export function NotificationList({ items }: { items: NoticeItem[] }) {
  const [list, setList] = useState(items);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const shown = tab === "all" ? list : list.filter((n) => !n.read);
  return (
    <Panel
      title={`Thông báo (${list.filter((n) => !n.read).length} chưa đọc)`}
      action={
        <div className="flex gap-2">
          <Button size="sm" variant={tab === "all" ? "default" : "outline"} onClick={() => setTab("all")}>
            Tất cả
          </Button>
          <Button size="sm" variant={tab === "unread" ? "default" : "outline"} onClick={() => setTab("unread")}>
            Chưa đọc
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setList((l) => l.map((n) => ({ ...n, read: true })));
              toast.success("Đã đánh dấu tất cả là đã đọc.");
            }}
          >
            Đánh dấu đã đọc
          </Button>
        </div>
      }
    >
      <ul className="divide-y divide-zinc-800/40">
        {shown.map((n) => (
          <li key={n.id} className="flex gap-3 py-4">
            <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-emerald-400")} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold text-sm text-white">{n.title}</p>
                <StatusBadge tone="neutral" label={n.type} />
              </div>
              <p className="mt-1 text-xs text-zinc-300">{n.body}</p>
              <p className="mt-1 text-[11px] text-zinc-500 font-mono">{n.time}</p>
            </div>
          </li>
        ))}
        {shown.length === 0 ? <li className="py-8 text-center text-xs text-zinc-500">Không có thông báo chưa đọc.</li> : null}
      </ul>
    </Panel>
  );
}

export function TextLink({
  to,
  params,
  children,
  className,
}: {
  to: string;
  params?: Record<string, string>;
  children: ReactNode;
  className?: string;
}) {
  const href = resolveHref(to, params);
  return (
    <Link
      href={href}
      className={cn(
        "font-semibold text-emerald-400 hover:text-emerald-300 hover:underline inline-flex items-center gap-1 transition-colors",
        className
      )}
    >
      {children}
    </Link>
  );
}

export function ButtonLink({
  to,
  params,
  children,
  variant = "default",
  className,
}: {
  to: string;
  params?: Record<string, string>;
  children: ReactNode;
  variant?: "default" | "outline" | "ghost";
  className?: string;
}) {
  const href = resolveHref(to, params);
  return (
    <Button asChild variant={variant} className={className}>
      <Link href={href}>{children}</Link>
    </Button>
  );
}
