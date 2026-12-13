"use client";

import { useState } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { BookOpen, Clock, GripVertical, Layers, ListVideo, Plus, Video } from "lucide-react";
import { EmptyState } from "@/components/admin/empty-state";
import { Field, inputCls, textareaCls } from "@/components/admin/form/field";
import { SelectField } from "@/components/admin/form/select-field";
import { FormDialog } from "@/components/admin/form-dialog";
import { RowActions } from "@/components/admin/row-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import type { ActionResult } from "@/lib/action";
import { formatDuration, formatDurationWords, toFa } from "@/lib/format";
import { toLatinDigits } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { LessonVideo } from "./lesson-video";
import type { CurriculumChapter, CurriculumLesson } from "./types";
import { useUploads } from "./video-upload-store";

type Actions = {
  saveChapter: (input: { courseId: number; id?: number; title: string; description: string }) => Promise<ActionResult>;
  deleteChapter: (id: number) => Promise<ActionResult>;
  saveLesson: (input: { courseId: number; chapterId: number; id?: number; title: string; description: string; durationSeconds: number }) => Promise<ActionResult<{ id: number }>>;
  deleteLesson: (id: number) => Promise<ActionResult>;
  removeLessonVideo: (lessonId: number) => Promise<ActionResult>;
  reorder: (input: { courseId: number; chapters: { id: number; lessons: number[] }[] }) => Promise<ActionResult>;
};

export function CurriculumBuilder({ courseId, chapters: initial, actions }: { courseId: number; chapters: CurriculumChapter[]; actions: Actions }) {
  const [chapters, setChapters] = useState(initial);
  // Re-sync with fresh server data (after refresh) without an effect.
  const [synced, setSynced] = useState(initial);
  if (synced !== initial) {
    setSynced(initial);
    setChapters(initial);
  }
  const uploads = useUploads();

  const [chapterDialog, setChapterDialog] = useState<{ id?: number; title: string; description: string } | null>(null);
  const [lessonDialog, setLessonDialog] = useState<{ id?: number; chapterId: number; title: string; description: string; duration: string } | null>(null);

  const saveChapter = useAction(actions.saveChapter, { onSuccess: () => setChapterDialog(null) });
  const saveLesson = useAction(actions.saveLesson, { onSuccess: () => setLessonDialog(null) });
  const del = useAction(actions.deleteChapter);
  const delLesson = useAction(actions.deleteLesson);
  const reorder = useAction(actions.reorder, { successToast: false });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const persist = (next: CurriculumChapter[]) => {
    const prev = chapters;
    setChapters(next);
    reorder.run({ courseId, chapters: next.map((c) => ({ id: c.id, lessons: c.lessons.map((l) => l.id) })) }).then((res) => !res.ok && setChapters(prev));
  };

  const onChapterDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = chapters.findIndex((c) => `c${c.id}` === active.id);
    const to = chapters.findIndex((c) => `c${c.id}` === over.id);
    if (from < 0 || to < 0) return;
    persist(arrayMove(chapters, from, to));
  };

  const onLessonDragEnd = (chapterId: number) => ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    persist(
      chapters.map((c) => {
        if (c.id !== chapterId) return c;
        const from = c.lessons.findIndex((l) => `l${l.id}` === active.id);
        const to = c.lessons.findIndex((l) => `l${l.id}` === over.id);
        return from < 0 || to < 0 ? c : { ...c, lessons: arrayMove(c.lessons, from, to) };
      })
    );
  };

  const totalLessons = chapters.reduce((n, c) => n + c.lessons.length, 0);
  const totalSeconds = chapters.reduce((n, c) => n + c.lessons.reduce((m, l) => m + l.durationSeconds, 0), 0);
  const withVideo = chapters.reduce((n, c) => n + c.lessons.filter((l) => l.video?.status === "ready").length, 0);

  const parseDuration = (s: string) => {
    const parts = toLatinDigits(s).trim().split(":").map((p) => Number(p) || 0);
    return parts.reduce((acc, p) => acc * 60 + p, 0);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-sage-900/[0.07] md:flex-row md:items-center md:justify-between">
        <div className="grid grid-cols-3 gap-6 md:flex md:gap-10">
          <Stat icon={Layers} label="فصل" value={toFa(chapters.length)} />
          <Stat icon={ListVideo} label="جلسه" value={`${toFa(totalLessons)}`} sub={totalLessons ? `${toFa(withVideo)} دارای ویدیو` : undefined} />
          <Stat icon={Clock} label="مدت کل" value={totalSeconds ? formatDurationWords(totalSeconds) : "—"} />
        </div>
        <Button onClick={() => setChapterDialog({ title: "", description: "" })} className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
          <Plus className="size-4" /> فصل جدید
        </Button>
      </div>

      {chapters.length === 0 ? (
        <div className="rounded-2xl bg-white ring-1 ring-sage-900/[0.07]">
          <EmptyState
            icon={BookOpen}
            title="هنوز فصلی اضافه نشده"
            description="دوره را به چند فصل تقسیم کنید و برای هر فصل جلسه‌ها و ویدیوهایشان را اضافه کنید."
            action={
              <Button onClick={() => setChapterDialog({ title: "", description: "" })} className="h-10 rounded-xl bg-sage-800 hover:bg-sage-900">
                <Plus className="size-4" /> افزودن اولین فصل
              </Button>
            }
          />
        </div>
      ) : (
        <DndContext id="curriculum-chapters" sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis]} onDragEnd={onChapterDragEnd}>
          <SortableContext items={chapters.map((c) => `c${c.id}`)} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-4">
              {chapters.map((chapter, ci) => (
                <SortableItem key={chapter.id} id={`c${chapter.id}`}>
                  {(handle) => (
                    <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-sage-900/[0.07]">
                      <header className="flex items-center gap-3 border-b border-sage-900/[0.06] bg-sage-50/50 px-4 py-3.5">
                        {handle}
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sage-800 text-xs font-bold text-white">{toFa(ci + 1)}</span>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-bold text-sage-950">{chapter.title}</h3>
                          <p className="text-xs text-sage-900/50">
                            {toFa(chapter.lessons.length)} جلسه
                            {chapter.lessons.some((l) => l.durationSeconds) && ` · ${formatDurationWords(chapter.lessons.reduce((m, l) => m + l.durationSeconds, 0))}`}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 rounded-lg text-sage-700"
                          onClick={() => setLessonDialog({ chapterId: chapter.id, title: "", description: "", duration: "" })}
                        >
                          <Plus className="size-3.5" /> جلسه
                        </Button>
                        <RowActions
                          onEdit={() => setChapterDialog({ id: chapter.id, title: chapter.title, description: chapter.description ?? "" })}
                          onDelete={async () => (await del.run(chapter.id)).ok}
                          deleteDescription={
                            chapter.lessons.length
                              ? `فصل «${chapter.title}» با ${toFa(chapter.lessons.length)} جلسه و همه‌ی ویدیوهایش برای همیشه حذف می‌شود.`
                              : `فصل «${chapter.title}» حذف می‌شود.`
                          }
                        />
                      </header>

                      {chapter.lessons.length === 0 ? (
                        <button
                          type="button"
                          onClick={() => setLessonDialog({ chapterId: chapter.id, title: "", description: "", duration: "" })}
                          className="flex w-full items-center justify-center gap-2 px-5 py-8 text-sm text-sage-900/50 transition hover:bg-sage-50/60 hover:text-sage-800"
                        >
                          <Plus className="size-4" /> افزودن اولین جلسه‌ی این فصل
                        </button>
                      ) : (
                        <DndContext id={`curriculum-lessons-${chapter.id}`} sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis]} onDragEnd={onLessonDragEnd(chapter.id)}>
                          <SortableContext items={chapter.lessons.map((l) => `l${l.id}`)} strategy={verticalListSortingStrategy}>
                            <ol className="divide-y divide-sage-900/[0.05]">
                              {chapter.lessons.map((lesson, li) => (
                                <SortableItem key={lesson.id} id={`l${lesson.id}`} as="li">
                                  {(lhandle) => (
                                    <LessonRow
                                      courseId={courseId}
                                      lesson={lesson}
                                      index={li}
                                      handle={lhandle}
                                      task={uploads[lesson.id]}
                                      removeVideo={actions.removeLessonVideo}
                                      onEdit={() =>
                                        setLessonDialog({
                                          id: lesson.id,
                                          chapterId: chapter.id,
                                          title: lesson.title,
                                          description: lesson.description ?? "",
                                          duration: lesson.durationSeconds ? toLatinDigits(formatDuration(lesson.durationSeconds)) : "",
                                        })
                                      }
                                      onDelete={async () => (await delLesson.run(lesson.id)).ok}
                                    />
                                  )}
                                </SortableItem>
                              ))}
                            </ol>
                          </SortableContext>
                        </DndContext>
                      )}
                    </section>
                  )}
                </SortableItem>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <FormDialog
        open={!!chapterDialog}
        onOpenChange={(o) => !o && setChapterDialog(null)}
        title={chapterDialog?.id ? "ویرایش فصل" : "فصل جدید"}
        icon={Layers}
        pending={saveChapter.pending}
        onSubmit={() => chapterDialog && saveChapter.run({ courseId, ...chapterDialog })}
      >
        {chapterDialog && (
          <>
            <Field label="عنوان فصل" htmlFor="ch-title" required error={saveChapter.fieldErrors.title}>
              <Input id="ch-title" autoFocus value={chapterDialog.title} maxLength={255} onChange={(e) => setChapterDialog({ ...chapterDialog, title: e.target.value })} className={inputCls} />
            </Field>
            <Field label="توضیح کوتاه (اختیاری)" htmlFor="ch-desc" error={saveChapter.fieldErrors.description}>
              <Textarea id="ch-desc" value={chapterDialog.description} maxLength={2000} onChange={(e) => setChapterDialog({ ...chapterDialog, description: e.target.value })} className={textareaCls} />
            </Field>
          </>
        )}
      </FormDialog>

      <FormDialog
        open={!!lessonDialog}
        onOpenChange={(o) => !o && setLessonDialog(null)}
        title={lessonDialog?.id ? "ویرایش جلسه" : "جلسه‌ی جدید"}
        description={lessonDialog?.id ? undefined : "پس از ایجاد جلسه، ویدیوی آن را از همین صفحه آپلود کنید."}
        icon={Video}
        pending={saveLesson.pending}
        onSubmit={() => {
          if (!lessonDialog) return;
          const { duration, ...rest } = lessonDialog;
          saveLesson.run({ courseId, ...rest, durationSeconds: parseDuration(duration) });
        }}
      >
        {lessonDialog && (
          <>
            <Field label="عنوان جلسه" htmlFor="ls-title" required error={saveLesson.fieldErrors.title}>
              <Input id="ls-title" autoFocus value={lessonDialog.title} maxLength={255} onChange={(e) => setLessonDialog({ ...lessonDialog, title: e.target.value })} className={inputCls} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="فصل" htmlFor="ls-chapter">
                <SelectField
                  id="ls-chapter"
                  value={String(lessonDialog.chapterId)}
                  onChange={(x) => setLessonDialog({ ...lessonDialog, chapterId: Number(x) })}
                  options={chapters.map((c, i) => ({ value: String(c.id), label: `فصل ${toFa(i + 1)}: ${c.title}` }))}
                />
              </Field>
              <Field label="مدت جلسه" htmlFor="ls-duration" error={saveLesson.fieldErrors.durationSeconds} hint="دقیقه:ثانیه — با آپلود ویدیو خودکار پر می‌شود.">
                <Input id="ls-duration" dir="ltr" placeholder="12:30" value={lessonDialog.duration} onChange={(e) => setLessonDialog({ ...lessonDialog, duration: e.target.value })} className={cn(inputCls, "text-left tabular-nums")} />
              </Field>
            </div>
            <Field label="توضیحات جلسه" htmlFor="ls-desc" error={saveLesson.fieldErrors.description}>
              <Textarea id="ls-desc" value={lessonDialog.description} maxLength={5000} onChange={(e) => setLessonDialog({ ...lessonDialog, description: e.target.value })} className={cn(textareaCls, "min-h-32")} />
            </Field>
          </>
        )}
      </FormDialog>
    </div>
  );
}

function LessonRow({
  courseId,
  lesson,
  index,
  handle,
  task,
  removeVideo,
  onEdit,
  onDelete,
}: {
  courseId: number;
  lesson: CurriculumLesson;
  index: number;
  handle: React.ReactNode;
  task?: ReturnType<typeof useUploads>[number];
  removeVideo: (lessonId: number) => Promise<ActionResult>;
  onEdit: () => void;
  onDelete: () => Promise<boolean>;
}) {
  return (
    <div className="flex flex-col gap-3 px-4 py-3.5 lg:flex-row lg:items-center">
      <div className="flex min-w-0 items-center gap-3 lg:w-[38%]">
        {handle}
        <span className="w-6 shrink-0 text-center text-xs font-semibold text-sage-900/40 tabular-nums">{toFa(index + 1)}</span>
        <div className="min-w-0 flex-1">
          <button type="button" onClick={onEdit} className="block max-w-full truncate text-start text-sm font-semibold text-sage-950 hover:text-sage-700">
            {lesson.title}
          </button>
          <p className="truncate text-xs text-sage-900/45">
            {lesson.durationSeconds ? formatDuration(lesson.durationSeconds) : "بدون مدت"}
            {lesson.description ? ` · ${lesson.description}` : ""}
          </p>
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <LessonVideo courseId={courseId} lessonId={lesson.id} video={lesson.video} task={task} removeAction={async (id) => removeVideo(id)} />
      </div>
      <RowActions
        onEdit={onEdit}
        onDelete={onDelete}
        deleteDescription={lesson.video ? `جلسه‌ی «${lesson.title}» و ویدیوی آن برای همیشه حذف می‌شود.` : `جلسه‌ی «${lesson.title}» حذف می‌شود.`}
      />
    </div>
  );
}

function SortableItem({ id, as: Tag = "div", children }: { id: string; as?: "div" | "li"; children: (handle: React.ReactNode) => React.ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      className="grid size-7 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-sage-900/30 transition hover:bg-sage-100 hover:text-sage-700 active:cursor-grabbing"
      aria-label="جابه‌جایی"
    >
      <GripVertical className="size-4" />
    </button>
  );
  return (
    <Tag
      ref={setNodeRef as never}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("relative", isDragging && "z-10 opacity-90 shadow-xl shadow-sage-900/10")}
    >
      {children(handle)}
    </Tag>
  );
}

function Stat({ icon: Icon, label, value, sub }: { icon: typeof Layers; label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="hidden size-10 place-items-center rounded-xl bg-sage-50 text-sage-600 ring-1 ring-sage-900/[0.05] sm:grid">
        <Icon className="size-5" strokeWidth={1.7} />
      </span>
      <div>
        <p className="text-[11px] text-sage-900/50">{label}</p>
        <p className="text-[15px] font-bold text-sage-950">{value}</p>
        {sub && <p className="text-[11px] text-sage-900/45">{sub}</p>}
      </div>
    </div>
  );
}
