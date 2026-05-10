import * as fs from 'node:fs';
import * as path from 'node:path';
import { LearnCategory } from '@prisma/client';

/**
 * The frontend mirrors the LearnCategory enum across four parallel color maps
 * in frontend/src/lib/learn-categories.ts. This test catches drift early:
 * if a category is added to Prisma without a corresponding entry on the
 * frontend (or vice versa), CI fails before users hit a runtime "missing
 * color" bug.
 *
 * We parse the frontend file as text rather than importing it because the
 * backend Jest config can't resolve `@/...` aliases from the frontend tree.
 */
describe('LearnCategory <-> frontend learn-categories sync', () => {
  const frontendPath = path.resolve(
    __dirname,
    '../../../frontend/src/lib/learn-categories.ts',
  );

  const FRONTEND_FILE_EXISTS = fs.existsSync(frontendPath);

  // Skip gracefully in environments where the frontend tree isn't checked
  // out (e.g. backend Docker build context). Locally and in CI both trees
  // exist, so the assertions still run there.
  const maybeIt = FRONTEND_FILE_EXISTS ? it : it.skip;

  function extractFrontendCategories(): Set<string> {
    const text = fs.readFileSync(frontendPath, 'utf-8');
    // Each map starts with `export const CATEGORY_..._COLORS:` and ends with
    // a closing brace. Within those blocks, keys look like `  SYSTEM_DESIGN:`.
    const blockRegex =
      /export const CATEGORY_[A-Z_]+_COLORS[^=]*=\s*\{([\s\S]*?)\n\};/g;
    const keys = new Set<string>();
    let match: RegExpExecArray | null;
    while ((match = blockRegex.exec(text)) !== null) {
      const body = match[1];
      const keyRegex = /^\s+([A-Z][A-Z0-9_]*)\s*:/gm;
      let keyMatch: RegExpExecArray | null;
      while ((keyMatch = keyRegex.exec(body)) !== null) {
        keys.add(keyMatch[1]);
      }
    }
    return keys;
  }

  maybeIt('every Prisma LearnCategory has a frontend color entry', () => {
    const frontendCats = extractFrontendCategories();
    const prismaCats = Object.values(LearnCategory);

    const missingOnFrontend = prismaCats.filter(
      (cat) => !frontendCats.has(cat),
    );
    expect(missingOnFrontend).toEqual([]);
  });

  maybeIt(
    'every frontend color entry maps to a known Prisma LearnCategory',
    () => {
      const frontendCats = extractFrontendCategories();
      const prismaCats = new Set(Object.values(LearnCategory));

      const orphanFrontendCats = [...frontendCats].filter(
        (cat) => !prismaCats.has(cat as LearnCategory),
      );
      expect(orphanFrontendCats).toEqual([]);
    },
  );
});
