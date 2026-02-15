// ─── Interview Questions Configuration ───────────────────────────────
//
// NOTE: Interview questions are now stored in the database!
// This file is kept for reference only.
//
// ─── Database-Driven Questions ────────────────────────────────────────
//
// Questions are managed via the InterviewQuestion database table.
// This allows adding/removing questions without redeploying.
//
// To manage questions:
// - Add: npm run questions:add (or edit prisma/add-question.ts)
// - Reseed: npm run questions:seed
// - View: npm run db:studio
// - Docs: See backend/prisma/README-questions.md
//
// ─── Question Interface ──────────────────────────────────────────────

export interface InterviewQuestion {
  slug: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  estimatedMinutes: number;
  keyTopics: string[];
  interviewerNotes: string;
}

// ─── Migration Notes ─────────────────────────────────────────────────
//
// Previously, questions were defined as static arrays in this file.
// They have been migrated to the database with these benefits:
//
// 1. No deployment needed to add/update questions
// 2. Questions can be managed via Prisma Studio
// 3. Usage analytics tracked automatically (usageCount field)
// 4. Questions can be activated/deactivated without deletion
// 5. Easier for non-developers to manage question bank
//
// Current question count (as of initial migration):
// - Easy: 8 questions
// - Medium: 12 questions  
// - Hard: 12 questions
// - Total: 32 questions
//
// ─── Question Categories ─────────────────────────────────────────────
//
// - Web Services (URL shorteners, pastebin, image hosting)
// - Social Media (Twitter, Instagram, LinkedIn)
// - Real-time Systems (Chat, Uber, notifications)
// - Infrastructure (Rate limiter, cache, message queue)
// - Databases (Key-value stores)
// - Data Systems (Search, web crawler)
// - E-Commerce (Shopping platforms, ticketing)
// - Media & Streaming (YouTube, Netflix, Spotify)
// - Geospatial (Maps, Yelp)
// - Financial Systems (Stock exchange, payment processing)
// - Storage & Sync (Google Drive, Dropbox)
// - Developer Tools (GitHub)
// - Object-Oriented Design (Parking lot)
//
// ─────────────────────────────────────────────────────────────────────
