// Self-host Monaco instead of fetching its AMD loader from the jsdelivr CDN.
//
// `@monaco-editor/react` → `@monaco-editor/loader` defaults to loading
// `https://cdn.jsdelivr.net/npm/monaco-editor@<v>/min/vs/loader.js` at runtime.
// Our production CSP is strict (`script-src 'self'`), so that CDN script is
// blocked, the editor never mounts, and the UI hangs on "still loading…".
//
// Bundling Monaco + its language workers with Vite and registering the instance
// via `loader.config({ monaco })` makes everything same-origin (`/assets/*`),
// so the editor loads under the existing strict CSP with no CDN dependency.
//
// This must run once, before any <Editor> renders — imported from main.tsx.
import * as monaco from 'monaco-editor';
import { loader } from '@monaco-editor/react';

import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';

self.MonacoEnvironment = {
  getWorker(_workerId, label) {
    if (label === 'json') return new jsonWorker();
    if (label === 'css' || label === 'scss' || label === 'less') return new cssWorker();
    if (label === 'html' || label === 'handlebars' || label === 'razor') return new htmlWorker();
    if (label === 'typescript' || label === 'javascript') return new tsWorker();
    return new editorWorker();
  },
};

// Use the locally bundled instance instead of fetching the AMD loader from a CDN.
loader.config({ monaco });
