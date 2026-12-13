"use client";

import { useEffect, useState, type ReactNode } from "react";
import { EditorContent, Node, mergeAttributes, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  Clapperboard,
  Eraser,
  Heading2,
  Heading3,
  Heading4,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  Palette,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Table2,
  Underline,
  Undo2,
} from "lucide-react";
import { Field, inputCls } from "@/components/admin/form/field";
import { FormDialog } from "@/components/admin/form-dialog";
import { MediaPickerDialog } from "@/components/admin/media/media-picker";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

// ── Custom nodes ────────────────────────────────────────────────────────────

/** Image that remembers which media-library item it came from. */
const MediaImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      mediaId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-media-id"),
        renderHTML: (attrs) => (attrs.mediaId ? { "data-media-id": attrs.mediaId } : {}),
      },
    };
  },
});

/** Inline video from the media library (preview clips — never paid course files). */
const MediaVideo = Node.create({
  name: "video",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      src: { default: null },
      mediaId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-media-id"),
        renderHTML: (attrs) => (attrs.mediaId ? { "data-media-id": attrs.mediaId } : {}),
      },
    };
  },
  parseHTML() {
    return [{ tag: "video[src]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["video", mergeAttributes(HTMLAttributes, { controls: "controls", preload: "metadata" })];
  },
});

const COLORS = [
  { label: "پیش‌فرض", value: "" },
  { label: "سبز", value: "#3d6b5f" },
  { label: "بنفش", value: "#6b5a8a" },
  { label: "قرمز", value: "#b4453a" },
  { label: "نارنجی", value: "#b8742a" },
  { label: "آبی", value: "#2f6690" },
  { label: "خاکستری", value: "#6b7280" },
];

export function RichEditor({
  value,
  onChange,
  placeholder = "محتوا را اینجا بنویسید...",
  minHeight = 420,
  invalid,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  invalid?: boolean;
}) {
  const [fullscreen, setFullscreen] = useState(false);
  const [picker, setPicker] = useState<"image" | "video" | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { rel: null, target: null } },
        codeBlock: false,
        code: false,
      }),
      MediaImage.configure({ inline: false, allowBase64: false }),
      MediaVideo,
      Table.configure({ resizable: false, HTMLAttributes: { class: "rich-table" } }),
      TableRow,
      TableHeader,
      TableCell,
      TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["right", "center", "left", "justify"], defaultAlignment: "right" }),
      Highlight.configure({ multicolor: false }),
      TextStyle,
      Color,
      Placeholder.configure({ placeholder }),
      CharacterCount,
    ],
    content: value,
    editorProps: {
      attributes: { class: "rich-content focus:outline-none", dir: "rtl" },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  // Keep the editor in sync when the value is replaced from outside (e.g. form reset).
  useEffect(() => {
    if (editor && !editor.isFocused && value !== editor.getHTML() && !(value === "" && editor.isEmpty)) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFullscreen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [fullscreen]);

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-sage-900/10 bg-white transition focus-within:border-sage-500 focus-within:ring-3 focus-within:ring-sage-500/15",
        invalid && "border-destructive",
        fullscreen && "fixed inset-3 z-[60] rounded-2xl shadow-2xl md:inset-6"
      )}
    >
      {editor ? (
        <Toolbar editor={editor} fullscreen={fullscreen} onFullscreen={() => setFullscreen((v) => !v)} onImage={() => setPicker("image")} onVideo={() => setPicker("video")} onLink={() => setLinkOpen(true)} />
      ) : (
        <div className="h-[49px] border-b border-sage-900/[0.07] bg-sage-50/60" />
      )}
      <div className={cn("overflow-y-auto px-5 py-4 md:px-8", fullscreen && "flex-1")} style={fullscreen ? undefined : { minHeight }}>
        <div className={cn(fullscreen && "mx-auto max-w-3xl")}>
          <EditorContent editor={editor} />
        </div>
      </div>
      {editor && <StatusBar editor={editor} />}

      <MediaPickerDialog
        open={!!picker}
        onOpenChange={(v) => !v && setPicker(null)}
        accept={picker === "video" ? ["video"] : ["image"]}
        title={picker === "video" ? "درج ویدیو از رسانه" : "درج تصویر از رسانه"}
        onPick={(m) => {
          if (!editor) return;
          if (m.kind === "video") {
            editor.chain().focus().insertContent({ type: "video", attrs: { src: m.url, mediaId: String(m.id) } }).run();
          } else {
            editor.chain().focus().setImage({ src: m.url, alt: m.alt ?? "", title: m.alt ?? undefined }).updateAttributes("image", { mediaId: String(m.id) }).run();
          }
        }}
      />
      {editor && <LinkDialog editor={editor} open={linkOpen} onOpenChange={setLinkOpen} />}
    </div>
  );
}

// ── Toolbar ─────────────────────────────────────────────────────────────────

function Btn({ label, active, disabled, onClick, children }: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onClick}
          disabled={disabled}
          aria-label={label}
          aria-pressed={active}
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-lg text-sage-900/70 transition hover:bg-sage-900/[0.06] hover:text-sage-950 disabled:pointer-events-none disabled:opacity-35",
            active && "bg-sage-800 text-white hover:bg-sage-800 hover:text-white"
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

const Sep = () => <span className="mx-1 h-5 w-px shrink-0 bg-sage-900/10" />;

function Toolbar({
  editor,
  fullscreen,
  onFullscreen,
  onImage,
  onVideo,
  onLink,
}: {
  editor: Editor;
  fullscreen: boolean;
  onFullscreen: () => void;
  onImage: () => void;
  onVideo: () => void;
  onLink: () => void;
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      highlight: e.isActive("highlight"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      h4: e.isActive("heading", { level: 4 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      table: e.isActive("table"),
      alignCenter: e.isActive({ textAlign: "center" }),
      alignLeft: e.isActive({ textAlign: "left" }),
      alignJustify: e.isActive({ textAlign: "justify" }),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
      color: (e.getAttributes("textStyle").color as string | undefined) ?? "",
    }),
  });
  const c = () => editor.chain().focus();
  const blockLabel = s.h2 ? "تیتر ۲" : s.h3 ? "تیتر ۳" : s.h4 ? "تیتر ۴" : "پاراگراف";

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-sage-900/[0.07] bg-sage-50/80 px-2 py-1.5 backdrop-blur">
      <Btn label="بازگشت (Ctrl+Z)" disabled={!s.canUndo} onClick={() => c().undo().run()}>
        <Undo2 className="size-4" />
      </Btn>
      <Btn label="انجام مجدد (Ctrl+Y)" disabled={!s.canRedo} onClick={() => c().redo().run()}>
        <Redo2 className="size-4" />
      </Btn>
      <Sep />
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-sage-900/80 hover:bg-sage-900/[0.06]" onMouseDown={(e) => e.preventDefault()}>
          {blockLabel}
          <ChevronDown className="size-3.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-44 rounded-xl">
          <DropdownMenuItem onSelect={() => c().setParagraph().run()} className="gap-2">
            <Pilcrow className="size-4" /> پاراگراف
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => c().toggleHeading({ level: 2 }).run()} className="gap-2 text-base font-bold">
            <Heading2 className="size-4" /> تیتر ۲
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => c().toggleHeading({ level: 3 }).run()} className="gap-2 font-bold">
            <Heading3 className="size-4" /> تیتر ۳
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => c().toggleHeading({ level: 4 }).run()} className="gap-2 text-[13px] font-bold">
            <Heading4 className="size-4" /> تیتر ۴
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Sep />
      <Btn label="ضخیم (Ctrl+B)" active={s.bold} onClick={() => c().toggleBold().run()}>
        <Bold className="size-4" />
      </Btn>
      <Btn label="مورب (Ctrl+I)" active={s.italic} onClick={() => c().toggleItalic().run()}>
        <Italic className="size-4" />
      </Btn>
      <Btn label="زیرخط (Ctrl+U)" active={s.underline} onClick={() => c().toggleUnderline().run()}>
        <Underline className="size-4" />
      </Btn>
      <Btn label="خط‌خورده" active={s.strike} onClick={() => c().toggleStrike().run()}>
        <Strikethrough className="size-4" />
      </Btn>
      <Btn label="هایلایت" active={s.highlight} onClick={() => c().toggleHighlight().run()}>
        <Highlighter className="size-4" />
      </Btn>
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger className="grid size-8 place-items-center rounded-lg text-sage-900/70 hover:bg-sage-900/[0.06]" aria-label="رنگ متن" onMouseDown={(e) => e.preventDefault()}>
          <Palette className="size-4" style={s.color ? { color: s.color } : undefined} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-40 rounded-xl">
          {COLORS.map((col) => (
            <DropdownMenuItem key={col.label} onSelect={() => (col.value ? c().setColor(col.value).run() : c().unsetColor().run())} className="gap-2">
              <span className="size-4 rounded-full ring-1 ring-black/10" style={{ background: col.value || "var(--color-sage-950)" }} />
              {col.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Sep />
      <Btn label="راست‌چین" active={!s.alignCenter && !s.alignLeft && !s.alignJustify} onClick={() => c().setTextAlign("right").run()}>
        <AlignRight className="size-4" />
      </Btn>
      <Btn label="وسط‌چین" active={s.alignCenter} onClick={() => c().setTextAlign("center").run()}>
        <AlignCenter className="size-4" />
      </Btn>
      <Btn label="چپ‌چین" active={s.alignLeft} onClick={() => c().setTextAlign("left").run()}>
        <AlignLeft className="size-4" />
      </Btn>
      <Btn label="تراز دوطرفه" active={s.alignJustify} onClick={() => c().setTextAlign("justify").run()}>
        <AlignJustify className="size-4" />
      </Btn>
      <Sep />
      <Btn label="فهرست نقطه‌ای" active={s.bullet} onClick={() => c().toggleBulletList().run()}>
        <List className="size-4" />
      </Btn>
      <Btn label="فهرست شماره‌دار" active={s.ordered} onClick={() => c().toggleOrderedList().run()}>
        <ListOrdered className="size-4" />
      </Btn>
      <Btn label="نقل‌قول" active={s.quote} onClick={() => c().toggleBlockquote().run()}>
        <Quote className="size-4" />
      </Btn>
      <Btn label="خط جداکننده" onClick={() => c().setHorizontalRule().run()}>
        <Minus className="size-4" />
      </Btn>
      <Sep />
      <Btn label="درج لینک" active={s.link} onClick={onLink}>
        <Link2 className="size-4" />
      </Btn>
      {s.link && (
        <Btn label="حذف لینک" onClick={() => c().extendMarkRange("link").unsetLink().run()}>
          <Link2Off className="size-4" />
        </Btn>
      )}
      <Btn label="درج تصویر از رسانه" onClick={onImage}>
        <ImagePlus className="size-4" />
      </Btn>
      <Btn label="درج ویدیو از رسانه" onClick={onVideo}>
        <Clapperboard className="size-4" />
      </Btn>
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger
          className={cn("flex h-8 items-center gap-1 rounded-lg px-1.5 text-sage-900/70 hover:bg-sage-900/[0.06]", s.table && "bg-sage-100 text-sage-900")}
          aria-label="جدول"
          onMouseDown={(e) => e.preventDefault()}
        >
          <Table2 className="size-4" />
          <ChevronDown className="size-3" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-52 rounded-xl">
          <DropdownMenuItem onSelect={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>درج جدول ۳×۳</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={!s.table} onSelect={() => c().addRowAfter().run()}>افزودن سطر بعد</DropdownMenuItem>
          <DropdownMenuItem disabled={!s.table} onSelect={() => c().addRowBefore().run()}>افزودن سطر قبل</DropdownMenuItem>
          <DropdownMenuItem disabled={!s.table} onSelect={() => c().addColumnAfter().run()}>افزودن ستون بعد</DropdownMenuItem>
          <DropdownMenuItem disabled={!s.table} onSelect={() => c().addColumnBefore().run()}>افزودن ستون قبل</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={!s.table} onSelect={() => c().mergeOrSplit().run()}>ادغام / تفکیک خانه‌ها</DropdownMenuItem>
          <DropdownMenuItem disabled={!s.table} onSelect={() => c().toggleHeaderRow().run()}>سطر عنوان روشن/خاموش</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={!s.table} onSelect={() => c().deleteRow().run()} className="text-rose-600">
            حذف سطر
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!s.table} onSelect={() => c().deleteColumn().run()} className="text-rose-600">
            حذف ستون
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!s.table} onSelect={() => c().deleteTable().run()} className="text-rose-600">
            حذف جدول
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Sep />
      <Btn label="پاک کردن قالب‌بندی" onClick={() => c().unsetAllMarks().clearNodes().run()}>
        <Eraser className="size-4" />
      </Btn>
      <div className="flex-1" />
      <Btn label={fullscreen ? "خروج از تمام‌صفحه (Esc)" : "تمام‌صفحه"} onClick={onFullscreen}>
        {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
      </Btn>
    </div>
  );
}

function StatusBar({ editor }: { editor: Editor }) {
  const { words, chars } = useEditorState({
    editor,
    selector: ({ editor: e }) => ({ words: e.storage.characterCount.words() as number, chars: e.storage.characterCount.characters() as number }),
  });
  return (
    <div className="flex items-center gap-4 border-t border-sage-900/[0.06] bg-sage-50/50 px-4 py-2 text-[11px] text-sage-900/50">
      <span>{toFa(words)} کلمه</span>
      <span>{toFa(chars)} کاراکتر</span>
      <span>حدود {toFa(Math.max(1, Math.round(words / 200)))} دقیقه مطالعه</span>
    </div>
  );
}

function LinkDialog({ editor, open, onOpenChange }: { editor: Editor; open: boolean; onOpenChange: (v: boolean) => void }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setUrl((editor.getAttributes("link").href as string | undefined) ?? "");
      setError("");
    }
  }

  const apply = () => {
    const v = url.trim();
    if (!v) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return onOpenChange(false);
    }
    const ok = /^(https?:\/\/|mailto:|tel:|\/)/i.test(v);
    if (!ok) return setError("آدرس باید با https:// یا / (لینک داخلی) شروع شود.");
    const chain = editor.chain().focus().extendMarkRange("link");
    if (editor.state.selection.empty && !editor.isActive("link")) {
      chain.insertContent({ type: "text", text: v, marks: [{ type: "link", attrs: { href: v } }] }).run();
    } else {
      chain.setLink({ href: v }).run();
    }
    onOpenChange(false);
  };

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="درج لینک" description="لینک‌های خارجی به‌صورت خودکار در تب جدید و با rel امن باز می‌شوند." icon={Link2} onSubmit={apply} submitLabel="اعمال">
      <Field label="آدرس" error={error} hint="برای حذف لینک، فیلد را خالی بگذارید.">
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com یا /courses" dir="ltr" autoFocus className={`${inputCls} text-left`} />
      </Field>
    </FormDialog>
  );
}
