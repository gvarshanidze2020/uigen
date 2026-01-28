# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Initial setup (install deps, generate Prisma client, run migrations)
npm run setup

# Development server (uses Turbopack)
npm run dev

# Build for production
npm run build

# Run linting
npm run lint

# Run all tests
npm test

# Run a single test file
npx vitest run src/lib/__tests__/file-system.test.ts

# Run tests in watch mode
npx vitest

# Reset database (destructive)
npm run db:reset
```

## Architecture Overview

UIGen is an AI-powered React component generator with live preview. Users describe components in natural language, Claude generates the code, and a live preview renders the result in real-time.

### Core Data Flow

1. **User Input** → `ChatInterface` sends message to `/api/chat`
2. **AI Processing** → Vercel AI SDK's `streamText()` calls Claude with tools
3. **Tool Execution** → AI uses `str_replace_editor` and `file_manager` tools to create/modify files
4. **Virtual File System** → Changes applied to in-memory `VirtualFileSystem` (no disk writes)
5. **Live Preview** → `PreviewFrame` transpiles JSX via Babel, creates import maps, renders in iframe
6. **Persistence** → On completion, messages and file system serialized to SQLite (authenticated users only)

### Key Directories

- `src/app/api/chat/route.ts` - Streaming chat endpoint, tool definitions, persistence logic
- `src/lib/file-system.ts` - `VirtualFileSystem` class for in-memory file operations
- `src/lib/contexts/` - React contexts for chat state and file system state
- `src/lib/transform/jsx-transformer.ts` - Babel transpilation and preview HTML generation
- `src/lib/tools/` - AI tool implementations (`str_replace_editor`, `file_manager`)
- `src/lib/prompts/generation.tsx` - System prompt for AI code generation
- `src/components/preview/PreviewFrame.tsx` - Live preview iframe with ESM import map
- `src/actions/` - Server actions for auth and project CRUD

### AI Tool System

The AI generates code through two tools defined in the chat route:

- **str_replace_editor**: Create, view, or modify files using string replacement
- **file_manager**: Rename or delete files

Tools operate on `VirtualFileSystem` and trigger preview refresh via `FileSystemContext`.

### Preview System

The preview uses:
- Babel standalone for JSX transpilation
- Blob URLs for local module resolution
- esm.sh CDN for external packages (React, etc.)
- Sandboxed iframe with `srcdoc`

### Database Schema

The database schema is defined in `prisma/schema.prisma`. Reference it to understand the structure of data stored in the database.

### Environment Variables

- `ANTHROPIC_API_KEY` - Optional; without it, a mock provider returns static demo components
- `JWT_SECRET` - For session token signing (7-day expiry, httpOnly cookies)

### Path Aliases

TypeScript path alias `@/*` maps to `./src/*`

## Code Style

Use comments sparingly. Only comment complex code. Prefix all comments with `GV_`.
