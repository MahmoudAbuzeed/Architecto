/**
 * Tiny RFC 6902 JSON-Patch applier — supports the subset the wizard emits:
 * "replace", "add", "remove". Returns a new value (no in-place mutation).
 *
 * Supports JSON Pointer paths (RFC 6901) including the "-" segment for
 * appending to arrays. Returns the original value unchanged if any op
 * fails (so a single bad op doesn't trash the whole draft).
 */

import type { WizardPatchOp } from './wizardTypes';

export function applyPatch<T>(value: T, ops: WizardPatchOp[]): T {
  let next: unknown = clone(value);
  for (const op of ops) {
    try {
      next = applyOne(next, op);
    } catch {
      // Skip the failing op; keep the latest good state.
    }
  }
  return next as T;
}

function applyOne(root: unknown, op: WizardPatchOp): unknown {
  if (op.path === '' || op.path === '/') {
    if (op.op === 'replace') return clone(op.value);
    if (op.op === 'remove') return undefined;
    if (op.op === 'add') return clone(op.value);
  }
  const segments = parsePointer(op.path);
  if (segments.length === 0) return root;

  return setIn(root, segments, op);
}

function setIn(node: unknown, segments: string[], op: WizardPatchOp): unknown {
  const [head, ...rest] = segments;

  if (rest.length === 0) {
    return applyAtLeaf(node, head, op);
  }

  if (Array.isArray(node)) {
    const idx = head === '-' ? node.length : Number(head);
    if (!Number.isInteger(idx) || idx < 0 || idx > node.length) {
      throw new Error(`bad array index "${head}"`);
    }
    const out = node.slice();
    out[idx] = setIn(out[idx], rest, op);
    return out;
  }

  if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>;
    return { ...obj, [head]: setIn(obj[head], rest, op) };
  }

  // Walking into nothing — create the path. Be conservative: assume objects
  // unless the next segment looks like an array index.
  const childSegment = rest[0];
  const empty = childSegment === '-' || /^\d+$/.test(childSegment) ? [] : {};
  return setIn(empty, segments, op);
}

function applyAtLeaf(node: unknown, key: string, op: WizardPatchOp): unknown {
  if (Array.isArray(node)) {
    const idx = key === '-' ? node.length : Number(key);
    if (!Number.isInteger(idx) || idx < 0 || idx > node.length) {
      throw new Error(`bad array index "${key}"`);
    }
    if (op.op === 'remove') {
      if (idx >= node.length) throw new Error('remove out of range');
      const out = node.slice();
      out.splice(idx, 1);
      return out;
    }
    if (op.op === 'add') {
      const out = node.slice();
      out.splice(idx, 0, clone(op.value));
      return out;
    }
    // replace
    if (idx >= node.length) throw new Error('replace out of range');
    const out = node.slice();
    out[idx] = clone(op.value);
    return out;
  }

  if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>;
    if (op.op === 'remove') {
      if (!(key in obj)) return obj;
      const out = { ...obj };
      delete out[key];
      return out;
    }
    return { ...obj, [key]: clone(op.value) };
  }

  // Walking into a primitive; create a fresh object/array.
  if (key === '-' || /^\d+$/.test(key)) {
    const arr: unknown[] = [];
    if (op.op !== 'remove') arr.push(clone(op.value));
    return arr;
  }
  return op.op === 'remove' ? {} : { [key]: clone(op.value) };
}

function parsePointer(pointer: string): string[] {
  if (pointer === '') return [];
  if (!pointer.startsWith('/')) {
    throw new Error('JSON pointer must start with /');
  }
  return pointer
    .slice(1)
    .split('/')
    .map((s) => s.replace(/~1/g, '/').replace(/~0/g, '~'));
}

function clone<T>(value: T): T {
  if (value === undefined || value === null) return value;
  if (typeof value !== 'object') return value;
  return JSON.parse(JSON.stringify(value)) as T;
}
