"use client";

import React, { useRef, useEffect } from 'react';
import { Trash2 } from 'lucide-react';

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    minHeight?: string;
}

export default function RichTextEditor({ value, onChange, placeholder, minHeight = '250px' }: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const execCmd = (command: string, val?: string) => {
        document.execCommand(command, false, val);
        editorRef.current?.focus();
        triggerChange();
    };

    const triggerChange = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            if (editorRef.current) {
                onChange(editorRef.current.innerHTML);
            }
        }, 500);
    };

    const handleClearAll = () => {
        if (editorRef.current && confirm('Clear everything?')) {
            editorRef.current.innerHTML = '';
            onChange('');
        }
    };

    const FONT_SIZES = [
        { label: '10px', value: '1' },
        { label: '12px', value: '2' },
        { label: '14px', value: '3' },
        { label: '16px', value: '4' },
        { label: '20px', value: '5' },
        { label: '24px', value: '6' },
        { label: '32px', value: '7' },
    ];

    const FONT_FAMILIES = [
        'Inter', 'Times New Roman', 'Arial', 'Georgia', 'Courier New', 'Verdana',
    ];

    const ToolbarBtn = ({ onClick, title, children }: { onClick: () => void; title: string; children: React.ReactNode }) => (
        <button
            onMouseDown={(e) => { e.preventDefault(); onClick(); }}
            className="p-1 px-2 rounded hover:bg-[var(--hover-bg)] text-[var(--text-secondary)] transition-colors border border-transparent hover:border-[var(--border-color)]"
            title={title}
        >
            {children}
        </button>
    );

    const Divider = () => <div className="w-px h-5 mx-1" style={{ backgroundColor: 'var(--border-color)' }} />;

    return (
        <div className="flex flex-col rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--card-bg)' }}>
            {/* Toolbar */}
            <div className="p-2 border-b flex items-center gap-1 flex-wrap" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
                <ToolbarBtn onClick={() => execCmd('bold')} title="Bold">
                    <strong className="text-xs font-black">B</strong>
                </ToolbarBtn>
                <ToolbarBtn onClick={() => execCmd('italic')} title="Italic">
                    <em className="text-xs font-serif italic">I</em>
                </ToolbarBtn>
                <ToolbarBtn onClick={() => execCmd('underline')} title="Underline">
                    <span className="text-xs underline">U</span>
                </ToolbarBtn>

                <Divider />

                <ToolbarBtn onClick={() => execCmd('hiliteColor', '#fef08a')} title="Highlight">
                    <span className="text-xs px-1 rounded bg-[#fef08a] text-[#713f12]">H</span>
                </ToolbarBtn>
                <ToolbarBtn onClick={() => execCmd('hiliteColor', 'transparent')} title="Remove Highlight">
                    <span className="text-[10px]">✕H</span>
                </ToolbarBtn>

                <Divider />

                <select
                    onChange={(e) => { if (e.target.value) execCmd('fontSize', e.target.value); }}
                    className="text-[11px] px-2 py-1 rounded bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-color)] outline-none cursor-pointer"
                    defaultValue=""
                >
                    <option value="" disabled>Size</option>
                    {FONT_SIZES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>

                <select
                    onChange={(e) => { if (e.target.value) execCmd('fontName', e.target.value); }}
                    className="text-[11px] px-2 py-1 rounded bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-color)] outline-none cursor-pointer"
                    defaultValue=""
                >
                    <option value="" disabled>Font</option>
                    {FONT_FAMILIES.map(f => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
                </select>

                <Divider />

                <ToolbarBtn onClick={() => execCmd('undo')} title="Undo">
                    <span className="text-xs">↩</span>
                </ToolbarBtn>
                <ToolbarBtn onClick={() => execCmd('redo')} title="Redo">
                    <span className="text-xs">↪</span>
                </ToolbarBtn>

                <Divider />

                <ToolbarBtn onClick={handleClearAll} title="Clear All">
                    <Trash2 className="w-3.5 h-3.5" />
                </ToolbarBtn>

                <span className="text-[10px] ml-auto mr-1 hidden sm:inline" style={{ color: 'var(--text-secondary)' }}>Auto-saving...</span>
            </div>

            {/* Editor Area */}
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={triggerChange}
                dangerouslySetInnerHTML={{ __html: value }}
                data-placeholder={placeholder}
                className="w-full p-5 outline-none text-sm leading-relaxed empty:before:content-[attr(data-placeholder)] empty:before:text-[var(--text-secondary)] empty:before:pointer-events-none"
                style={{ minHeight, color: 'var(--text-primary)' }}
            />
        </div>
    );
}
