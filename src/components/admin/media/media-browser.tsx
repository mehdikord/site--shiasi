"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition, type DragEvent } from "react";
import {
  Check,
  ChevronLeft,
  CloudUpload,
  Folder,
  FolderInput,
  FolderPlus,
  Home,
  Loader2,
  MoreHorizontal,
  Pencil,
  RotateCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  createFolderAction,
  deleteFolderAction,
  deleteMediaAction,
  listFoldersAction,
  listMediaAction,
  moveMediaAction,
  updateFolderAction,
} from "@/app/admins/(panel)/media/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Field, inputCls } from "@/components/admin/form/field";
import { FormDialog } from "@/components/admin/form-dialog";
import { FolderTree } from "@/components/admin/media/folder-tree";
import { MediaDetails } from "@/components/admin/media/media-details";
import { MediaThumb } from "@/components/admin/media/media-thumb";
import { readMediaDuration, uploadMediaFile, UploadError } from "@/components/admin/media/upload";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatBytes, toFa } from "@/lib/format";
import { MEDIA_ACCEPT, type MediaFolderItem, type MediaItem, type MediaKindName } from "@/lib/media";
import { cn } from "@/lib/utils";

type KindFilter = "all" | MediaKindName;

const kindLabels: Record<KindFilter, string> = { all: "همه", image: "تصویر", video: "ویدیو", audio: "صوت", document: "سند" };

type UploadTask = {
  key: string;
  file: File;
  folderId: number | null;
  status: "queued" | "uploading" | "done" | "error";
  progress: number;
  error?: string;
  attempts: number;
};

export type MediaBrowserProps =
  | { mode: "manage" }
  | { mode: "pick"; accept?: MediaKindName[]; onPick: (item: MediaItem) => void; initialFolderId?: number | null };

export function MediaBrowser(props: MediaBrowserProps) {
  const picking = props.mode === "pick";
  const accept = picking ? props.accept : undefined;
  const fixedKind: KindFilter = accept?.length === 1 ? accept[0] : "all";

  const [folders, setFolders] = useState<MediaFolderItem[]>([]);
  const [folderId, setFolderId] = useState<number | null>(picking ? (props.initialFolderId ?? null) : null);
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<KindFilter>(fixedKind);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [loading, startLoading] = useTransition();
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [active, setActive] = useState<MediaItem | null>(null);
  const [folderDialog, setFolderDialog] = useState<{ mode: "create" | "edit"; folder?: MediaFolderItem } | null>(null);
  const [uploads, setUploads] = useState<UploadTask[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);

  const currentFolder = folders.find((f) => f.id === folderId) ?? null;
  const subfolders = useMemo(() => (query ? [] : folders.filter((f) => f.parentId === folderId)), [folders, folderId, query]);

  const breadcrumbs = useMemo(() => {
    const chain: MediaFolderItem[] = [];
    let cur = currentFolder;
    while (cur) {
      chain.unshift(cur);
      cur = folders.find((f) => f.id === cur!.parentId) ?? null;
    }
    return chain;
  }, [currentFolder, folders]);

  const loadFolders = useCallback(async () => {
    const res = await listFoldersAction();
    if (res.ok && res.data) setFolders(res.data);
  }, []);

  const load = useCallback(
    (reset: boolean, nextPage = 1) => {
      startLoading(async () => {
        const res = await listMediaAction({ folderId, q: query, kind, page: nextPage });
        if (!res.ok || !res.data) {
          if (!res.ok) toast.error(res.error);
          return;
        }
        const data = res.data;
        setItems((prev) => (reset ? data.items : [...prev, ...data.items]));
        setHasMore(data.hasMore);
        setTotal(data.total);
        setPage(nextPage);
      });
    },
    [folderId, query, kind]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load
    void loadFolders();
  }, [loadFolders]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reload when the view changes
    setSelected(new Set());
    load(true);
  }, [load]);

  useEffect(() => {
    const t = setTimeout(() => setQuery(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  // ── Upload queue ──────────────────────────────────────────────────────────
  const enqueue = (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setUploads((prev) => [
      ...prev.filter((u) => u.status !== "done"),
      ...list.map((file) => ({ key: `${file.name}-${file.size}-${Math.random()}`, file, folderId, status: "queued" as const, progress: 0, attempts: 0 })),
    ]);
  };

  const running = uploads.filter((u) => u.status === "uploading").length;
  useEffect(() => {
    const next = uploads.find((u) => u.status === "queued");
    if (!next || running >= 3) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- queue scheduler
    setUploads((prev) => prev.map((u) => (u.key === next.key ? { ...u, status: "uploading", attempts: u.attempts + 1 } : u)));
    (async () => {
      const update = (patch: Partial<UploadTask>) => setUploads((prev) => prev.map((u) => (u.key === next.key ? { ...u, ...patch } : u)));
      try {
        const duration = await readMediaDuration(next.file);
        const item = await uploadMediaFile(next.file, { folderId: next.folderId, duration, onProgress: (p) => update({ progress: p }) });
        update({ status: "done", progress: 1 });
        if (next.folderId === folderId && !query) {
          setItems((prev) => [item, ...prev]);
          setTotal((t) => t + 1);
        }
        if (picking && (!accept || accept.includes(item.kind))) setActive(item);
      } catch (e) {
        const err = e instanceof UploadError ? e : new UploadError("آپلود ناموفق بود.", true);
        if (err.retryable && next.attempts < 3) {
          await new Promise((r) => setTimeout(r, 1500 * next.attempts));
          update({ status: "queued", progress: 0 });
        } else {
          update({ status: "error", error: err.message });
        }
      }
    })();
  }, [uploads, running, folderId, query, picking, accept]);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (e.dataTransfer.files?.length) enqueue(e.dataTransfer.files);
  };

  // ── Selection & bulk actions ──────────────────────────────────────────────
  const toggle = (id: number) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const removeLocal = (ids: number[]) => {
    setItems((prev) => prev.filter((i) => !ids.includes(i.id)));
    setTotal((t) => Math.max(0, t - ids.length));
    setSelected(new Set());
  };

  const bulkDelete = async () => {
    const ids = [...selected];
    const res = await deleteMediaAction(ids);
    if (!res.ok) {
      toast.error(res.error);
      return false;
    }
    toast.success(res.message);
    removeLocal(ids);
  };

  const bulkMove = async (target: number | null) => {
    const ids = [...selected];
    const res = await moveMediaAction(ids, target);
    if (!res.ok) return void toast.error(res.error);
    toast.success(res.message);
    if (target !== folderId && !query) removeLocal(ids);
    else load(true);
  };

  const isAllowed = (item: MediaItem) => !accept || accept.includes(item.kind);

  return (
    <div
      className="relative grid min-h-[480px] gap-5 lg:grid-cols-[230px_minmax(0,1fr)]"
      onDragEnter={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        dragDepth.current++;
        setDragging(true);
      }}
      onDragLeave={() => {
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (!dragDepth.current) setDragging(false);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center rounded-2xl border-2 border-dashed border-sage-500 bg-sage-50/90 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-2 text-sage-800">
            <CloudUpload className="size-10" strokeWidth={1.5} />
            <p className="font-bold">فایل‌ها را رها کنید</p>
            <p className="text-xs text-sage-900/60">در پوشه‌ی «{currentFolder?.name ?? "ریشه"}» آپلود می‌شوند</p>
          </div>
        </div>
      )}

      {/* Folder tree */}
      <aside data-tour={!picking ? "media-folders" : undefined} className="hidden flex-col gap-3 lg:flex">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-sage-900/50">پوشه‌ها</span>
          <Button data-tour={!picking ? "media-create-folder" : undefined} size="icon-sm" variant="ghost" className="rounded-lg" onClick={() => setFolderDialog({ mode: "create" })} aria-label="پوشه‌ی جدید">
            <FolderPlus className="size-4" />
          </Button>
        </div>
        <FolderTree
          folders={folders}
          activeId={folderId}
          onSelect={(id) => {
            setQ("");
            setQuery("");
            setFolderId(id);
          }}
        />
      </aside>

      <section className="flex min-w-0 flex-col gap-4">
        {/* Toolbar */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <nav data-tour={!picking ? "media-breadcrumb" : undefined} aria-label="مسیر پوشه" className="flex min-w-0 flex-1 flex-wrap items-center gap-1 text-sm">
              <button
                onClick={() => setFolderId(null)}
                className={cn("flex items-center gap-1.5 rounded-lg px-2 py-1 transition hover:bg-sage-900/[0.04]", !folderId ? "font-bold text-sage-950" : "text-sage-900/60")}
              >
                <Home className="size-4" />
                ریشه
              </button>
              {breadcrumbs.map((f) => (
                <span key={f.id} className="flex items-center gap-1">
                  <ChevronLeft className="size-3.5 text-sage-900/30" />
                  <button
                    onClick={() => setFolderId(f.id)}
                    className={cn("rounded-lg px-2 py-1 transition hover:bg-sage-900/[0.04]", f.id === folderId ? "font-bold text-sage-950" : "text-sage-900/60")}
                  >
                    {f.name}
                  </button>
                </span>
              ))}
              {currentFolder && (
                <DropdownMenu dir="rtl">
                  <DropdownMenuTrigger asChild>
                    <Button size="icon-sm" variant="ghost" className="rounded-lg" aria-label="عملیات پوشه">
                      <MoreHorizontal className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="rounded-xl">
                    <DropdownMenuItem className="gap-2" onSelect={() => setFolderDialog({ mode: "edit", folder: currentFolder })}>
                      <Pencil className="size-4" />
                      تغییر نام پوشه
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="gap-2 text-rose-600"
                      onSelect={async () => {
                        const res = await deleteFolderAction(currentFolder.id);
                        if (!res.ok) return void toast.error(res.error);
                        toast.success(res.message);
                        setFolderId(currentFolder.parentId);
                        void loadFolders();
                      }}
                    >
                      <Trash2 className="size-4" />
                      حذف پوشه (خالی)
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </nav>
            <Button data-tour={!picking ? "media-create-folder" : undefined} variant="outline" className="h-10 rounded-xl lg:hidden" onClick={() => setFolderDialog({ mode: "create" })}>
              <FolderPlus className="size-4" />
              پوشه
            </Button>
            <Button data-tour={!picking ? "media-upload" : undefined} className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900" onClick={() => fileInput.current?.click()}>
              <CloudUpload className="size-4" />
              آپلود فایل
            </Button>
            <input
              ref={fileInput}
              type="file"
              multiple
              hidden
              accept={accept ? accept.map((k) => (k === "document" ? "application/pdf" : `${k}/*`)).join(",") : MEDIA_ACCEPT}
              onChange={(e) => {
                if (e.target.files) enqueue(e.target.files);
                e.target.value = "";
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-52 flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-sage-500" />
              <input
                data-tour={!picking ? "media-search" : undefined}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="جست‌وجو در همه‌ی فایل‌ها..."
                className="h-10 w-full rounded-xl border border-sage-900/10 bg-white ps-9 pe-3 text-sm outline-none focus:border-sage-500 focus:ring-3 focus:ring-sage-500/15"
              />
            </div>
            <div data-tour={!picking ? "media-folder-select" : undefined} className="lg:hidden">
              <Select value={folderId ? String(folderId) : "root"} onValueChange={(v) => setFolderId(v === "root" ? null : Number(v))}>
                <SelectTrigger className="h-10 w-44 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="root">ریشه</SelectItem>
                  {folders.map((f) => (
                    <SelectItem key={f.id} value={String(f.id)}>
                      {f.path}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {fixedKind === "all" && (
              <div data-tour={!picking ? "media-kind-filter" : undefined} className="flex gap-1 rounded-xl bg-sage-900/[0.04] p-1">
                {(["all", "image", "video", "audio", "document"] as KindFilter[])
                  .filter((k) => k === "all" || !accept || accept.includes(k as MediaKindName))
                  .map((k) => (
                    <button
                      key={k}
                      onClick={() => setKind(k)}
                      className={cn("h-8 rounded-lg px-3 text-[13px] transition", kind === k ? "bg-white font-semibold text-sage-950 shadow-sm" : "text-sage-900/60 hover:text-sage-950")}
                    >
                      {kindLabels[k]}
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Upload queue */}
        {uploads.length > 0 && (
          <div className="flex flex-col gap-2 rounded-2xl bg-sage-50/70 p-3 ring-1 ring-sage-900/[0.06]">
            <div className="flex items-center justify-between px-1 text-xs text-sage-900/60">
              <span>
                آپلودها: {toFa(uploads.filter((u) => u.status === "done").length)} از {toFa(uploads.length)}
              </span>
              {uploads.every((u) => u.status === "done" || u.status === "error") && (
                <button className="hover:text-sage-950" onClick={() => setUploads([])}>
                  بستن
                </button>
              )}
            </div>
            <ul className="flex max-h-48 flex-col gap-1.5 overflow-y-auto">
              {uploads.map((u) => (
                <li key={u.key} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2 ring-1 ring-sage-900/[0.05]">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-sage-900" dir="ltr">
                        {u.file.name}
                      </span>
                      <span className="shrink-0 text-sage-900/50">{formatBytes(u.file.size)}</span>
                    </span>
                    {u.status === "error" ? (
                      <span className="mt-1 block text-[11px] text-rose-600">{u.error}</span>
                    ) : (
                      <Progress value={Math.round(u.progress * 100)} className="mt-1.5 h-1.5 bg-sage-100 [&>*]:bg-sage-600" />
                    )}
                  </span>
                  {u.status === "uploading" || u.status === "queued" ? (
                    <Loader2 className="size-4 animate-spin text-sage-500" />
                  ) : u.status === "done" ? (
                    <Check className="size-4 text-emerald-600" />
                  ) : (
                    <button onClick={() => setUploads((p) => p.map((x) => (x.key === u.key ? { ...x, status: "queued", attempts: 0, error: undefined } : x)))} aria-label="تلاش دوباره">
                      <RotateCw className="size-4 text-sage-600" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Bulk bar */}
        {!picking && selected.size > 0 && (
          <div data-tour="media-selection" className="flex flex-wrap items-center gap-2 rounded-xl bg-sage-900 px-4 py-2.5 text-sm text-white">
            <span className="font-semibold">{toFa(selected.size)} فایل انتخاب شده</span>
            <div className="flex-1" />
            <Select onValueChange={(v) => bulkMove(v === "root" ? null : Number(v))}>
              <SelectTrigger className="h-8 w-44 rounded-lg border-white/20 bg-white/10 text-white">
                <FolderInput className="size-4" />
                <SelectValue placeholder="انتقال به..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="root">ریشه</SelectItem>
                {folders.map((f) => (
                  <SelectItem key={f.id} value={String(f.id)}>
                    {f.path}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ConfirmButton
              trigger={
                <Button size="sm" className="h-8 rounded-lg bg-rose-500 hover:bg-rose-600">
                  <Trash2 className="size-4" />
                  حذف
                </Button>
              }
              description={`${toFa(selected.size)} فایل برای همیشه از فضای ذخیره‌سازی حذف می‌شوند.`}
              onConfirm={bulkDelete}
            />
            <Button size="icon-sm" variant="ghost" className="text-white hover:bg-white/10 hover:text-white" onClick={() => setSelected(new Set())} aria-label="لغو انتخاب">
              <X className="size-4" />
            </Button>
          </div>
        )}

        {/* Grid */}
        <div className="flex items-center justify-between text-xs text-sage-900/50">
          <span>{query ? `نتایج جست‌وجو برای «${query}»: ${toFa(total)} فایل` : `${toFa(total)} فایل`}</span>
          {loading && <Loader2 className="size-4 animate-spin" />}
        </div>

        <div data-tour={!picking ? "media-files" : undefined} className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {subfolders.map((f) => (
            <button
              key={`f${f.id}`}
              onDoubleClick={() => setFolderId(f.id)}
              onClick={() => setFolderId(f.id)}
              className="group flex aspect-[4/3.6] flex-col items-center justify-center gap-2 rounded-2xl bg-white p-3 ring-1 ring-sage-900/[0.07] transition hover:-translate-y-0.5 hover:ring-sage-500/40"
            >
              <Folder className="size-12 fill-sand-200 text-sand-500 transition group-hover:scale-105" strokeWidth={1.2} />
              <span className="w-full truncate text-center text-[13px] font-semibold text-sage-900">{f.name}</span>
              <span className="w-full truncate text-center text-[11px] text-sage-900/40" dir="ltr">
                /{f.path}
              </span>
            </button>
          ))}

          {items.map((item, itemIndex) => {
            const isSel = picking ? active?.id === item.id : selected.has(item.id);
            const allowed = isAllowed(item);
            return (
              <div
                key={item.id}
                data-tour={!picking && itemIndex === 0 ? "media-file-first" : undefined}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-2xl bg-white ring-1 transition",
                  isSel ? "ring-2 ring-sage-600" : "ring-sage-900/[0.07] hover:ring-sage-500/40",
                  !allowed && "opacity-40"
                )}
              >
                <button
                  type="button"
                  disabled={!allowed}
                  onClick={() => (picking ? setActive(item) : setActive(item))}
                  onDoubleClick={() => picking && allowed && props.onPick(item)}
                  className="text-start"
                >
                  <MediaThumb item={item} className="aspect-[4/3]" />
                  <span className="flex flex-col gap-0.5 px-3 py-2">
                    <span className="truncate text-[12.5px] font-medium text-sage-900" dir="ltr">
                      {item.fileName}
                    </span>
                    <span className="text-[11px] text-sage-900/45">
                      {formatBytes(item.size)}
                      {item.width ? ` · ${toFa(item.width)}×${toFa(item.height ?? 0)}` : ""}
                    </span>
                  </span>
                </button>
                {!picking && (
                  <span
                    className={cn("absolute top-2 start-2 rounded-md bg-white/90 p-0.5 shadow-sm transition", selected.size || isSel ? "opacity-100" : "opacity-0 group-hover:opacity-100")}
                  >
                    <Checkbox checked={selected.has(item.id)} onCheckedChange={() => toggle(item.id)} aria-label="انتخاب فایل" className="data-checked:border-sage-700 data-checked:bg-sage-700" />
                  </span>
                )}
                {picking && isSel && (
                  <span className="absolute top-2 start-2 grid size-6 place-items-center rounded-full bg-sage-700 text-white shadow">
                    <Check className="size-3.5" />
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {!loading && !items.length && !subfolders.length && (
          <button
            onClick={() => fileInput.current?.click()}
            className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-sage-900/10 px-6 py-14 text-center transition hover:border-sage-500/50 hover:bg-sage-50/50"
          >
            <CloudUpload className="size-10 text-sage-400" strokeWidth={1.4} />
            <span className="font-bold text-sage-950">{query ? "فایلی پیدا نشد" : "این پوشه خالی است"}</span>
            <span className="text-sm text-sage-900/55">فایل‌ها را به اینجا بکشید یا برای انتخاب کلیک کنید</span>
          </button>
        )}

        {hasMore && (
          <Button variant="outline" disabled={loading} onClick={() => load(false, page + 1)} className="mx-auto h-10 rounded-xl">
            {loading && <Loader2 className="size-4 animate-spin" />}
            نمایش فایل‌های بیشتر
          </Button>
        )}

        {picking && (
          <div className="sticky bottom-0 -mx-1 mt-auto flex items-center gap-3 border-t border-sage-900/[0.06] bg-white/95 px-1 pt-3 backdrop-blur">
            {active ? (
              <span className="flex min-w-0 flex-1 items-center gap-3">
                <MediaThumb item={active} className="size-11 shrink-0 rounded-lg" sizes="44px" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold" dir="ltr">
                    {active.fileName}
                  </span>
                  <span className="text-xs text-sage-900/50" dir="ltr">
                    {active.url}
                  </span>
                </span>
              </span>
            ) : (
              <span className="flex-1 text-sm text-sage-900/50">یک فایل انتخاب یا آپلود کنید.</span>
            )}
            <Button disabled={!active || !isAllowed(active)} onClick={() => active && props.onPick(active)} className="h-10 min-w-32 rounded-xl bg-sage-800 hover:bg-sage-900">
              <Check className="size-4" />
              انتخاب
            </Button>
          </div>
        )}
      </section>

      {!picking && (
        <MediaDetails
          item={active}
          folders={folders}
          onClose={() => setActive(null)}
          onUpdated={(it) => {
            setActive(it);
            setItems((prev) => (it.folderId === folderId || query ? prev.map((x) => (x.id === it.id ? it : x)) : prev.filter((x) => x.id !== it.id)));
          }}
          onDeleted={(id) => {
            setActive(null);
            removeLocal([id]);
          }}
        />
      )}

      <FolderDialog
        state={folderDialog}
        parentId={folderId}
        onClose={() => setFolderDialog(null)}
        onSaved={async (created) => {
          setFolderDialog(null);
          await loadFolders();
          if (created) setFolderId(created.id);
          else load(true);
        }}
      />
    </div>
  );
}

function FolderDialog({
  state,
  parentId,
  onClose,
  onSaved,
}: {
  state: { mode: "create" | "edit"; folder?: MediaFolderItem } | null;
  parentId: number | null;
  onClose: () => void;
  onSaved: (created?: MediaFolderItem) => void;
}) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const [lastState, setLastState] = useState(state);

  if (state !== lastState) {
    setLastState(state);
    setName(state?.folder?.name ?? "");
    setSlug(state?.folder?.slug ?? "");
    setErrors({});
  }

  const submit = () =>
    start(async () => {
      const res =
        state?.mode === "edit" && state.folder
          ? await updateFolderAction(state.folder.id, { name, slug })
          : await createFolderAction({ name, slug, parentId });
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        return void toast.error(res.error);
      }
      toast.success(res.message);
      onSaved(state?.mode === "create" ? (res.data as MediaFolderItem) : undefined);
    });

  return (
    <FormDialog
      open={!!state}
      onOpenChange={(v) => !v && onClose()}
      title={state?.mode === "edit" ? "ویرایش پوشه" : "پوشه‌ی جدید"}
      description={state?.mode === "edit" ? "تغییر نام لاتین، آدرس همه‌ی فایل‌های داخل پوشه را تغییر می‌دهد." : "نام لاتین پوشه در آدرس فایل‌ها استفاده می‌شود."}
      icon={FolderPlus}
      pending={pending}
      onSubmit={submit}
    >
      <Field label="نام نمایشی" required error={errors.name} tour={!state || state.mode === "create" ? "media-folder-name" : undefined}>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً: تصاویر محصولات" className={inputCls} autoFocus />
      </Field>
      <Field label="نام لاتین (در آدرس)" error={errors.slug} hint="فقط حروف انگلیسی، عدد و خط تیره. مثال: products">
        <Input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} placeholder="products" dir="ltr" className={`${inputCls} text-left`} />
      </Field>
    </FormDialog>
  );
}
