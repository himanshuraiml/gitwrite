"use client";

import React from 'react';
import {
    Bold,
    Italic,
    Heading1,
    Heading2,
    List,
    ListOrdered,
    Quote,
    Link as LinkIcon,
    Code,
    Table,
    Underline as UnderlineIcon,
    Strikethrough,
    Type,
    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignJustify,
    Image as ImageIcon,
    Sigma,
    FunctionSquare
} from 'lucide-react';
import { editorRef } from '@/lib/editorRef';
import { cn } from '@/lib/utils';

export default function FormattingToolbar() {
    const applyFormat = (type: string) => {
        const editor = editorRef.current;
        if (!editor) return;

        const selection = editor.getSelection();
        if (!selection) return;

        const model = editor.getModel();
        if (!model) return;

        const selectedText = model.getValueInRange(selection);

        let replacement = '';

        switch (type) {
            case 'bold':
                replacement = `**${selectedText || 'text'}**`;
                break;
            case 'italic':
                replacement = `*${selectedText || 'text'}*`;
                break;
            case 'h1':
                replacement = `\n# ${selectedText || 'Heading 1'}`;
                break;
            case 'h2':
                replacement = `\n## ${selectedText || 'Heading 2'}`;
                break;
            case 'list':
                replacement = `\n- ${selectedText || 'item'}`;
                break;
            case 'numlist':
                replacement = `\n1. ${selectedText || 'item'}`;
                break;
            case 'quote':
                replacement = `\n> ${selectedText || 'quote'}`;
                break;
            case 'code':
                replacement = `\n\`\`\`\n${selectedText || 'code'}\n\`\`\`\n`;
                break;
            case 'link':
                replacement = `[${selectedText || 'link'}](https://)`;
                break;
            case 'table':
                replacement = `\n| Header | Header |\n| :--- | :--- |\n| Cell | Cell |`;
                break;
            case 'image':
                const url = prompt('Image URL:', 'https://');
                if (!url) return;
                const alt = prompt('Alt Text:', 'description');
                replacement = `![${alt || ''}](${url})`;
                break;
            case 'strikethrough':
                replacement = `~~${selectedText || 'text'}~~`;
                break;
            case 'underline':
                replacement = `<u>${selectedText || 'text'}</u>`;
                break;
            case 'math-inline':
                replacement = `$${selectedText || 'E = mc^2'}$`;
                break;
            case 'math-block':
                replacement = `\n$$\n${selectedText || 'E = mc^2'}\n$$\n`;
                break;
            case 'align-left':
                replacement = `<div align="left">\n\n${selectedText || 'text'}\n\n</div>`;
                break;
            case 'align-center':
                replacement = `<center>\n\n${selectedText || 'text'}\n\n</center>`;
                break;
            case 'align-right':
                replacement = `<div align="right">\n\n${selectedText || 'text'}\n\n</div>`;
                break;
            case 'align-justify':
                replacement = `<div align="justify">\n\n${selectedText || 'text'}\n\n</div>`;
                break;
        }

        editor.executeEdits('format', [
            {
                range: selection,
                text: replacement,
                forceMoveMarkers: true,
            }
        ]);

        editor.focus();
    };

    const ToolButton = ({ icon: Icon, onClick, label }: any) => (
        <button
            onClick={onClick}
            className="p-1.5 rounded-md hover:bg-white/10 text-neutral-400 hover:text-white transition-all group relative"
            title={label}
        >
            <Icon className="w-3.5 h-3.5" />
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-neutral-800 text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 border border-white/10">
                {label}
            </div>
        </button>
    );

    return (
        <div className="flex items-center gap-0.5 px-4 h-10 border-b border-white/5 bg-black/20 backdrop-blur-md shrink-0">
            <ToolButton icon={Heading1} onClick={() => applyFormat('h1')} label="Heading 1" />
            <ToolButton icon={Heading2} onClick={() => applyFormat('h2')} label="Heading 2" />

            <div className="w-px h-4 bg-white/5 mx-1" />

            <ToolButton icon={Bold} onClick={() => applyFormat('bold')} label="Bold (Ctrl+B)" />
            <ToolButton icon={Italic} onClick={() => applyFormat('italic')} label="Italic (Ctrl+I)" />
            <ToolButton icon={UnderlineIcon} onClick={() => applyFormat('underline')} label="Underline" />
            <ToolButton icon={Strikethrough} onClick={() => applyFormat('strikethrough')} label="Strikethrough" />

            <div className="w-px h-4 bg-white/5 mx-1" />

            <ToolButton icon={List} onClick={() => applyFormat('list')} label="Bullet List" />
            <ToolButton icon={ListOrdered} onClick={() => applyFormat('numlist')} label="Numbered List" />

            <div className="w-px h-4 bg-white/5 mx-1" />

            <ToolButton icon={AlignLeft} onClick={() => applyFormat('align-left')} label="Align Left" />
            <ToolButton icon={AlignCenter} onClick={() => applyFormat('align-center')} label="Align Center" />
            <ToolButton icon={AlignRight} onClick={() => applyFormat('align-right')} label="Align Right" />
            <ToolButton icon={AlignJustify} onClick={() => applyFormat('align-justify')} label="Justify" />

            <div className="w-px h-4 bg-white/5 mx-1" />

            <ToolButton icon={ImageIcon} onClick={() => applyFormat('image')} label="Insert Image" />
            <ToolButton icon={Sigma} onClick={() => applyFormat('math-inline')} label="Inline Math" />
            <ToolButton icon={FunctionSquare} onClick={() => applyFormat('math-block')} label="Math Block" />

            <div className="w-px h-4 bg-white/5 mx-1" />

            <ToolButton icon={Quote} onClick={() => applyFormat('quote')} label="Blockquote" />
            <ToolButton icon={Code} onClick={() => applyFormat('code')} label="Code Block" />
            <ToolButton icon={LinkIcon} onClick={() => applyFormat('link')} label="Insert Link" />
            <ToolButton icon={Table} onClick={() => applyFormat('table')} label="Insert Table" />

            <div className="flex-1" />

            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                <Type className="w-3 h-3 text-indigo-400" />
                <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-tighter">Markdown Mode</span>
            </div>
        </div>
    );
}
