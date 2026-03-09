"use client";

import React, { useCallback, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import Underline from '@tiptap/extension-underline';
import {
    Bold, Italic, Underline as UnderlineIcon, Highlighter,
    List, ListOrdered, Heading1, Heading2, Undo, Redo,
    Type,
} from 'lucide-react';

interface DraftEditorProps {
    content: string;
    onSave: (html: string) => void;
    placeholder?: string;
}

function ToolbarButton({ onClick, active, children, title }: {
    onClick: () => void;
    active?: boolean;
    children: React.ReactNode;
    title: string;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={title}
            className={`p-1.5 rounded-lg transition-all ${active
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-700'
                }`}
        >
            {children}
        </button>
    );
}

export default function DraftEditor({ content, onSave, placeholder }: DraftEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [1, 2, 3] },
            }),
            Highlight.configure({
                multicolor: true,
                HTMLAttributes: {
                    class: 'draft-highlight',
                },
            }),
            Underline,
        ],
        content: content || '',
        editorProps: {
            attributes: {
                class: 'prose prose-invert prose-sm max-w-none focus:outline-none min-h-[200px] px-4 py-3',
            },
        },
        onBlur({ editor }) {
            onSave(editor.getHTML());
        },
    });

    // Update content when prop changes
    useEffect(() => {
        if (editor && content !== editor.getHTML()) {
            editor.commands.setContent(content || '');
        }
    }, [content]);

    // Auto-save with debounce
    useEffect(() => {
        if (!editor) return;

        let timeout: NodeJS.Timeout;
        const handler = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                onSave(editor.getHTML());
            }, 2000);
        };

        editor.on('update', handler);
        return () => {
            clearTimeout(timeout);
            editor.off('update', handler);
        };
    }, [editor, onSave]);

    if (!editor) {
        return (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 animate-pulse">
                <div className="h-6 bg-zinc-800 rounded w-1/3 mb-3"></div>
                <div className="h-4 bg-zinc-800 rounded w-full mb-2"></div>
                <div className="h-4 bg-zinc-800 rounded w-2/3"></div>
            </div>
        );
    }

    return (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            {/* Toolbar */}
            <div className="flex items-center gap-1 px-3 py-2 border-b border-zinc-800 bg-zinc-900/80 flex-wrap">
                <ToolbarButton
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    active={editor.isActive('bold')}
                    title="Bold"
                >
                    <Bold className="w-4 h-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    active={editor.isActive('italic')}
                    title="Italic"
                >
                    <Italic className="w-4 h-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    active={editor.isActive('underline')}
                    title="Underline"
                >
                    <UnderlineIcon className="w-4 h-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={() => editor.chain().focus().toggleHighlight().run()}
                    active={editor.isActive('highlight')}
                    title="Highlight"
                >
                    <Highlighter className="w-4 h-4" />
                </ToolbarButton>

                <div className="w-px h-5 bg-zinc-700 mx-1"></div>

                <ToolbarButton
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                    active={editor.isActive('heading', { level: 1 })}
                    title="Heading 1"
                >
                    <Heading1 className="w-4 h-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    active={editor.isActive('heading', { level: 2 })}
                    title="Heading 2"
                >
                    <Heading2 className="w-4 h-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={() => editor.chain().focus().setParagraph().run()}
                    active={editor.isActive('paragraph')}
                    title="Paragraph"
                >
                    <Type className="w-4 h-4" />
                </ToolbarButton>

                <div className="w-px h-5 bg-zinc-700 mx-1"></div>

                <ToolbarButton
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    active={editor.isActive('bulletList')}
                    title="Bullet List"
                >
                    <List className="w-4 h-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    active={editor.isActive('orderedList')}
                    title="Ordered List"
                >
                    <ListOrdered className="w-4 h-4" />
                </ToolbarButton>

                <div className="w-px h-5 bg-zinc-700 mx-1"></div>

                <ToolbarButton
                    onClick={() => editor.chain().focus().undo().run()}
                    title="Undo"
                >
                    <Undo className="w-4 h-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={() => editor.chain().focus().redo().run()}
                    title="Redo"
                >
                    <Redo className="w-4 h-4" />
                </ToolbarButton>

                {/* Character count */}
                <div className="ml-auto text-[10px] font-mono text-zinc-600">
                    {editor.storage.characterCount?.characters?.() ?? editor.getText().length} chars
                </div>
            </div>

            {/* Editor Content */}
            <EditorContent editor={editor} />

            {/* Styles for the editor */}
            <style jsx global>{`
                .ProseMirror {
                    min-height: 200px;
                    padding: 12px 16px;
                    color: #e4e4e7;
                    font-size: 14px;
                    line-height: 1.6;
                }
                .ProseMirror:focus {
                    outline: none;
                }
                .ProseMirror p.is-editor-empty:first-child::before {
                    content: '${placeholder || "Start writing your draft..."}';
                    color: #52525b;
                    float: left;
                    pointer-events: none;
                    height: 0;
                }
                .ProseMirror h1 {
                    font-size: 1.5em;
                    font-weight: 700;
                    margin: 0.5em 0;
                    color: #fafafa;
                }
                .ProseMirror h2 {
                    font-size: 1.25em;
                    font-weight: 600;
                    margin: 0.5em 0;
                    color: #e4e4e7;
                }
                .ProseMirror h3 {
                    font-size: 1.1em;
                    font-weight: 600;
                    margin: 0.4em 0;
                    color: #d4d4d8;
                }
                .ProseMirror ul, .ProseMirror ol {
                    padding-left: 1.5em;
                    margin: 0.5em 0;
                }
                .ProseMirror li {
                    margin: 0.2em 0;
                }
                .ProseMirror ul li::marker {
                    color: #3b82f6;
                }
                .ProseMirror ol li::marker {
                    color: #3b82f6;
                }
                .draft-highlight, .ProseMirror mark {
                    background-color: rgba(250, 204, 21, 0.3);
                    border-radius: 3px;
                    padding: 1px 3px;
                }
                .ProseMirror strong {
                    color: #fafafa;
                    font-weight: 700;
                }
                .ProseMirror em {
                    color: #a1a1aa;
                }
                .ProseMirror u {
                    text-decoration-color: #3b82f6;
                }
            `}</style>
        </div>
    );
}
