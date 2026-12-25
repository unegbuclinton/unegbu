"use client";

import * as React from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Code2,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
  Upload,
} from "lucide-react";
import { sanitizeHttpUrl } from "@/lib/urls";

interface TipTapEditorProps {
  /** Initial HTML when mounted (pass a unique `key` per post to isolate undo history). */
  initialValue: string;
  onChange: (html: string) => void;
  onUploadInlineImage?: (file: File) => Promise<string | null>;
}

function ToolbarButton({
  active,
  disabled,
  onClick,
  label,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`h-8 w-8 flex items-center justify-center rounded-[2px] border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
        active
          ? "border-accent bg-accent-soft text-accent"
          : "border-transparent text-ink-secondary hover:text-ink hover:bg-surface-elevated"
      }`}
    >
      {children}
    </button>
  );
}

export function TipTapEditor({
  initialValue,
  onChange,
  onUploadInlineImage,
}: TipTapEditorProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [isDraggingImage, setIsDraggingImage] = React.useState(false);

  const uploadFnRef = React.useRef(onUploadInlineImage);
  const editorRef = React.useRef<Editor | null>(null);

  React.useEffect(() => {
    uploadFnRef.current = onUploadInlineImage;
  }, [onUploadInlineImage]);

  const insertUploadedImage = React.useCallback(async (file: File) => {
    const targetEditor = editorRef.current;
    if (!targetEditor || targetEditor.isDestroyed || !file.type.startsWith("image/")) {
      return;
    }

    const uploader = uploadFnRef.current;
    if (uploader) {
      setUploading(true);
      try {
        const url = await uploader(file);
        const liveEditor = editorRef.current;
        if (url && liveEditor && !liveEditor.isDestroyed) {
          liveEditor
            .chain()
            .focus()
            .setImage({ src: url, alt: file.name.replace(/\.[^.]+$/, "") })
            .run();
        }
      } finally {
        setUploading(false);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const liveEditor = editorRef.current;
      if (
        typeof reader.result === "string" &&
        liveEditor &&
        !liveEditor.isDestroyed
      ) {
        liveEditor
          .chain()
          .focus()
          .setImage({ src: reader.result, alt: file.name })
          .run();
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: {
          openOnClick: false,
          HTMLAttributes: {
            rel: "noopener noreferrer",
            target: "_blank",
          },
        },
      }),
      ImageExtension.configure({
        inline: false,
      }),
      Placeholder.configure({
        placeholder:
          "Write your thoughts, architecture notes, or drop/paste images straight into the post...",
      }),
    ],
    content: initialValue,
    editorProps: {
      attributes: {
        class:
          "discourse-prose min-h-[320px] px-5 py-4 focus:outline-none focus-visible:outline-none",
      },
      handlePaste: (_view, event) => {
        const items = Array.from(event.clipboardData?.items ?? []);
        const imageItem = items.find((item) => item.type.startsWith("image/"));
        if (!imageItem) return false;

        const file = imageItem.getAsFile();
        if (!file) return false;

        event.preventDefault();
        void insertUploadedImage(file);
        return true;
      },
      handleDrop: (_view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []);
        const imageFile = files.find((f) => f.type.startsWith("image/"));
        if (!imageFile) return false;

        event.preventDefault();
        setIsDraggingImage(false);
        void insertUploadedImage(imageFile);
        return true;
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getHTML());
    },
  });

  React.useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  const handleSetLink = () => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const raw = window.prompt(
      "Enter https:// URL (leave empty to remove link):",
      previousUrl ?? "https://"
    );
    if (raw === null) return;
    if (raw.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    const safeUrl = sanitizeHttpUrl(raw);
    if (!safeUrl) {
      window.alert("Please enter a valid http:// or https:// URL.");
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: safeUrl })
      .run();
  };

  const handleImagePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await insertUploadedImage(file);
  };

  const wordCount = editor
    ? editor
        .getText()
        .trim()
        .split(/\s+/)
        .filter(Boolean).length
    : 0;
  const estMinutes = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div
      className={`relative border rounded-[2px] overflow-hidden bg-canvas transition-colors ${
        isDraggingImage
          ? "border-accent ring-1 ring-accent/40"
          : "border-hairline-strong"
      }`}
      onDragOver={(e) => {
        if (Array.from(e.dataTransfer.types).includes("Files")) {
          e.preventDefault();
          setIsDraggingImage(true);
        }
      }}
      onDragLeave={() => setIsDraggingImage(false)}
      onDrop={() => setIsDraggingImage(false)}
    >
      {/* Toolbar */}
      <div className="px-3 py-2 border-b border-hairline bg-surface flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-0.5">
          <ToolbarButton
            label="Heading 2"
            active={editor?.isActive("heading", { level: 2 })}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2 className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            label="Heading 3"
            active={editor?.isActive("heading", { level: 3 })}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <Heading3 className="h-3.5 w-3.5" />
          </ToolbarButton>

          <span className="h-4 w-px bg-hairline mx-1.5" aria-hidden="true" />

          <ToolbarButton
            label="Bold"
            active={editor?.isActive("bold")}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            label="Italic"
            active={editor?.isActive("italic")}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic className="h-3.5 w-3.5" />
          </ToolbarButton>

          <span className="h-4 w-px bg-hairline mx-1.5" aria-hidden="true" />

          <ToolbarButton
            label="Bullet List"
            active={editor?.isActive("bulletList")}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            label="Ordered List"
            active={editor?.isActive("orderedList")}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            label="Blockquote"
            active={editor?.isActive("blockquote")}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          >
            <Quote className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            label="Code Block"
            active={editor?.isActive("codeBlock")}
            onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
          >
            <Code2 className="h-3.5 w-3.5" />
          </ToolbarButton>

          <span className="h-4 w-px bg-hairline mx-1.5" aria-hidden="true" />

          <ToolbarButton
            label="Add Link"
            active={editor?.isActive("link")}
            onClick={handleSetLink}
          >
            <Link2 className="h-3.5 w-3.5" />
          </ToolbarButton>

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="ml-1 inline-flex items-center gap-1.5 h-8 px-2.5 border border-hairline-strong hover:border-accent text-ink-secondary hover:text-accent font-mono text-[10px] uppercase tracking-[0.11em] rounded-[2px] transition-colors cursor-pointer disabled:opacity-40"
            title="Upload and insert image into post"
          >
            <ImagePlus className="h-3.5 w-3.5 text-accent" />
            <span>{uploading ? "Uploading..." : "Add Image"}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            onChange={handleImagePicked}
            className="hidden"
          />

          <span className="h-4 w-px bg-hairline mx-1.5" aria-hidden="true" />

          <ToolbarButton
            label="Undo"
            disabled={!editor?.can().undo()}
            onClick={() => editor?.chain().focus().undo().run()}
          >
            <Undo2 className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            label="Redo"
            disabled={!editor?.can().redo()}
            onClick={() => editor?.chain().focus().redo().run()}
          >
            <Redo2 className="h-3.5 w-3.5" />
          </ToolbarButton>
        </div>

        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted tabular-nums">
          {wordCount} words · ~{estMinutes} min
        </span>
      </div>

      {/* Editor Surface */}
      <EditorContent editor={editor} />

      {/* Drag Overlay */}
      {isDraggingImage ? (
        <div className="pointer-events-none absolute inset-0 bg-canvas/85 backdrop-blur-xs flex flex-col items-center justify-center gap-2 z-20">
          <Upload className="h-6 w-6 text-accent" />
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink">
            Drop image to upload &amp; insert
          </span>
        </div>
      ) : null}

      {/* Bottom Hint Bar */}
      <div className="px-4 py-2 border-t border-hairline bg-surface/60 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-ink-muted">
        <span>
          Drag &amp; drop photos, paste screenshots (⌘V), or click Add Image —
          uploaded directly to Supabase Storage (up to 10 MB).
        </span>
      </div>
    </div>
  );
}
