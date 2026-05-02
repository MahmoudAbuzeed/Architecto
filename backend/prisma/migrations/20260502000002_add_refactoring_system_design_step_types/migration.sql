-- Extend StepType enum with two new step kinds:
--   REFACTORING   - candidate refactors smelly starter code; reviewer grades quality + behavior preservation
--   SYSTEM_DESIGN - candidate draws an architecture on a whiteboard; reviewer grades coverage + reasoning
--
-- Postgres 12+ supports ALTER TYPE ... ADD VALUE outside a transaction. Each statement is isolated
-- so a single migration must split them; Prisma runs each statement separately, so this is fine.

ALTER TYPE "StepType" ADD VALUE IF NOT EXISTS 'REFACTORING';
ALTER TYPE "StepType" ADD VALUE IF NOT EXISTS 'SYSTEM_DESIGN';
