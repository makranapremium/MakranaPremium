
"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { Button } from "@/components/ui/button";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Undo,
  Redo,
} from "lucide-react";
import { ITiptapContent } from "@/lib/models";

interface ProductDescriptionEditorProps {
  value: ITiptapContent;
  onChange: (content: ITiptapContent) => void;
}

export default function ProductDescriptionEditor({
  value,
  onChange,
}: ProductDescriptionEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-blue-600 underline",
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: false,
      }),
    ],

    content: value,

    immediatelyRender: false,

    onUpdate: ({ editor }) => {
      onChange(editor.getJSON() as ITiptapContent);
    },

    editorProps: {
      attributes: {
        class:
          "prose prose-sm max-w-none min-h-[250px] p-4 focus:outline-none",
      },
    },
  });

  if (!editor) return null;

  const addLink = () => {
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("Enter URL:", previousUrl);

    if (url === null) return;

    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url })
      .run();
  };

  const addImage = () => {
    const url = window.prompt("Enter image URL:");

    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const toolbarButton = (
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
    active = false,
    disabled = false
  ) => (
    <Button
      key={label}
      type="button"
      size="sm"
      variant={active ? "default" : "outline"}
      disabled={disabled}
      onClick={onClick}
      title={label}
      className="h-8 w-8 p-0"
    >
      {icon}
    </Button>
  );

  return (
    <div className="overflow-hidden rounded-md border">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 border-b bg-gray-50 p-2">
        {toolbarButton(
          "Bold",
          <Bold size={16} />,
          () => editor.chain().focus().toggleBold().run(),
          editor.isActive("bold")
        )}

        {toolbarButton(
          "Italic",
          <Italic size={16} />,
          () => editor.chain().focus().toggleItalic().run(),
          editor.isActive("italic")
        )}

        {toolbarButton(
          "Underline",
          <UnderlineIcon size={16} />,
          () => editor.chain().focus().toggleUnderline().run(),
          editor.isActive("underline")
        )}

        {toolbarButton(
          "Heading 2",
          <Heading2 size={16} />,
          () =>
            editor.chain().focus().toggleHeading({ level: 2 }).run(),
          editor.isActive("heading", { level: 2 })
        )}

        {toolbarButton(
          "Heading 3",
          <Heading3 size={16} />,
          () =>
            editor.chain().focus().toggleHeading({ level: 3 }).run(),
          editor.isActive("heading", { level: 3 })
        )}

        {toolbarButton(
          "Bullet List",
          <List size={16} />,
          () => editor.chain().focus().toggleBulletList().run(),
          editor.isActive("bulletList")
        )}

        {toolbarButton(
          "Numbered List",
          <ListOrdered size={16} />,
          () => editor.chain().focus().toggleOrderedList().run(),
          editor.isActive("orderedList")
        )}

        {toolbarButton(
          "Blockquote",
          <Quote size={16} />,
          () => editor.chain().focus().toggleBlockquote().run(),
          editor.isActive("blockquote")
        )}

        {toolbarButton(
          "Add Link",
          <LinkIcon size={16} />,
          addLink,
          editor.isActive("link")
        )}

        {toolbarButton(
          "Add Image",
          <ImageIcon size={16} />,
          addImage
        )}

        {toolbarButton(
          "Undo",
          <Undo size={16} />,
          () => editor.chain().focus().undo().run(),
          false,
          !editor.can().undo()
        )}

        {toolbarButton(
          "Redo",
          <Redo size={16} />,
          () => editor.chain().focus().redo().run(),
          false,
          !editor.can().redo()
        )}
      </div>

      {/* Editor */}
      <EditorContent editor={editor} />

      <div className="border-t bg-gray-50 px-3 py-2 text-xs text-gray-500">
        Write a detailed product description using rich text formatting.
      </div>
    </div>
  );
}
