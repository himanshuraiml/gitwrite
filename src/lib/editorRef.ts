/**
 * editorRef.ts — Singleton ref for the Monaco editor instance.
 * Imported by both MonacoEditor (to set) and AiSidebar (to inject text back).
 */
import { createRef } from 'react';
import type * as monaco from 'monaco-editor';

export const editorRef = createRef<monaco.editor.IStandaloneCodeEditor | null>() as React.MutableRefObject<monaco.editor.IStandaloneCodeEditor | null>;
