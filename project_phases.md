# GitWrite AI - Missing Features & Phase Breakdown

Based on the Product Requirements Document (PRD) and the current state of the codebase, the following missing features have been identified, and a phased execution plan has been formulated to bring the application up to the MVP and Phase 2 levels.

## Analysis of Current Implementation vs PRD

### 🟢 Implemented Features
- **Editor Base:** Monaco Editor configured with custom Monarch syntax highlighting for Markdown and LaTeX.
- **GitHub Sync (Basic):** Manual commit and push mechanism to GitHub via raw Personal Access Token (PAT).
- **History View:** Version history viewer allowing diff comparisons of previously committed states.
- **AI Assistant (Basic):** A simple chat sidebar utilizing the Groq API via Vercel AI SDK.
- **PDF Export Base:** Stub action `triggerPdfExport` which queues a GitHub action for Pandoc processing.

### 🔴 Missing MVP Features (Phase 1)
1. **Proper Authentication (5.1)**
   - Missing proper GitHub OAuth login flow (NextAuth/Auth.js).
   - Missing repository selection UI.
   - Missing draft branch creation & management.
2. **Editor Enhancements (5.2)**
   - Live rendering for KaTeX (Inline/Block math) outside the editor view.
   - BibTeX citation handling.
   - Mermaid diagram rendering capabilities.
3. **Live Preview (5.3)**
   - **Completely missing:** True side-by-side template rendering preview.
   - Missing real-time word count & citation count.
   - Missing section completeness check.
4. **Auto GitHub Sync (5.4)**
   - Missing real-time `OnChange` -> Debounce (10s) -> Auto-commit workflow.
   - Missing smart commit messaging (`feat: update <section>`).
5. **AI Assistant Enhanced UX (5.6)**
   - Missing Inline AI Flow: Highlight text -> Ask AI -> Preview -> Accept/Reject.
   - Missing specific NLP capabilities structured as tools: grammar, tone rewrite, abstract compression, citation suggestions, reviewer critique, etc.
6. **Non-Functional Requirements (8)**
   - Offline Mode (Local cache + sync on reconnect).
   - Ensuring no manuscript is stored on the server (Verify API routes don't log inputs).

---

## Phased Execution Plan

### Phase 1: Authentication & Editor Maturation
**Goal:** Secure the app with proper OAuth, make the editor fully functional with KaTeX, and implement the Side-by-Side Live Preview.
- [ ] **Task 1.1:** Integrate `next-auth` for GitHub OAuth login. Remove raw PAT input and utilize OAuth tokens.
- [ ] **Task 1.2:** Implement repository selection and draft branch creation upon login.
- [ ] **Task 1.3:** Build a Side-by-Side Live Preview pane using `react-markdown`, `rehype-katex`, `remark-math`, and MermaidJS.
- [ ] **Task 1.4:** Implement real-time document metrics (word count, citation count).

### Phase 2: Autonomous Git & AI UX
**Goal:** Automate version control and deeply integrate AI into the writing process.
- [ ] **Task 2.1:** Implement `lodash.debounce` on editor changes to trigger the auto-commit workflow every 10 seconds.
- [ ] **Task 2.2:** Build a parser to generate semantic commit messages based on what section was recently edited.
- [ ] **Task 2.3:** Overhaul the AI Sidebar into an "Inline Assistant": allow highlighting text in Monaco, sending it to the Groq API for rewriting, and injecting the diff back into the editor.
- [ ] **Task 2.4:** Add predefined AI Prompts as buttons (Grammar check, Reviewer Critique, Abstract Compression).

### Phase 3: Template Engine Integration & Offline Mode
**Goal:** Complete the LaTeX/Pandoc conversion rendering loop and make the web app robust offline.
- [ ] **Task 3.1:** Integrate Template selections completely (IEEE, ACM, Springer) into the UI and pass them effectively to the GitHub Action.
- [ ] **Task 3.2:** Introduce local IndexedDB/localStorage caching for Offline Mode. Buffer changes and push when the network is restored.

### Phase 4: Advanced Features (Phase 2 of PRD)
**Goal:** Elevate GitWrite AI to a top-tier collaborative and analytical writing tool.
- [ ] **Task 4.1:** Implement Yjs for Real-time CRDT collaboration.
- [ ] **Task 4.2:** Integrate citation graph visualizations and DOI -> BibTeX auto-fetching.
- [ ] **Task 4.3:** Build a multi-file book project manager.
- [ ] **Task 4.4:** Introduce AI Literature Summarizer & Research Gap Detector agent.
