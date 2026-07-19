/**
 * Category Service
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * Helpers for the self-referential "Field" tree used by the Projects explorer.
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * The tree is one table (`Category`) with `parentId` pointing at itself:
 *
 *   Super-category (root, parentId = null)   e.g. "Tech"
 *     └─ Field                                e.g. "Web Development"
 *         └─ Tool group                       e.g. "API Tools"
 *             └─ ...nested to any depth
 *
 * Each node stores `ancestorIds` — a MATERIALIZED PATH of [self, ...ancestors].
 * That turns "everything in this subtree" into a single, non-recursive query.
 *
 * WHY a materialized path instead of walking the tree?
 * - Subtree reads happen on every Projects request; walking parent→child each
 *   time is wasteful. With `ancestorIds`, a subtree lookup is one filter.
 * - The only cost is rewriting descendants' `ancestorIds` when an admin MOVES a
 *   node — a rare, admin-only action (see `moveCategory`).
 *
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { prisma } from "../prisma";
import type { Category } from "@prisma/client";

// ═══════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════

/** A category plus its nested children — the shape the UI drills through. */
export type CategoryNode = Category & {
  children: CategoryNode[];
  /** Number of projects in this node's whole subtree (self + descendants). */
  projectCount?: number;
};

/** A flattened category option with a breadcrumb label — for admin pickers. */
export type CategoryOption = {
  id: string;
  /** Full breadcrumb path, e.g. "Tech › Web Development › API Tools". */
  label: string;
  /** Nesting depth (0 = super-category) — used to indent options. */
  depth: number;
};

/**
 * Flatten category rows into an ordered `CategoryOption[]` (depth-first, using
 * `displayOrder`), each labelled with its full breadcrumb path. Server-side
 * helper for the admin Category picker.
 */
export function buildCategoryOptions(
  rows: { id: string; name: string; parentId: string | null }[],
): CategoryOption[] {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const childrenOf = new Map<string | null, typeof rows>();
  for (const r of rows) {
    const key = r.parentId;
    if (!childrenOf.has(key)) childrenOf.set(key, []);
    childrenOf.get(key)!.push(r);
  }

  const labelFor = (r: { id: string; name: string; parentId: string | null }): string => {
    const parts: string[] = [r.name];
    let cur = r.parentId ? byId.get(r.parentId) : undefined;
    while (cur) {
      parts.unshift(cur.name);
      cur = cur.parentId ? byId.get(cur.parentId) : undefined;
    }
    return parts.join(" › ");
  };

  const out: CategoryOption[] = [];
  const walk = (parentId: string | null, depth: number) => {
    for (const r of childrenOf.get(parentId) ?? []) {
      out.push({ id: r.id, label: labelFor(r), depth });
      walk(r.id, depth + 1);
    }
  };
  walk(null, 0);
  return out;
}

// ═══════════════════════════════════════════════════════════════════════════
// Materialized-path helpers
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Build the `ancestorIds` array for a node given its parent.
 * Result is [self, ...parent's ancestors]. For a root, it's just [self].
 *
 * @param selfId    the node's own id
 * @param parentId  the parent's id, or null for a root node
 */
export async function buildAncestorIds(
  selfId: string,
  parentId: string | null,
): Promise<string[]> {
  if (!parentId) return [selfId];

  const parent = await prisma.category.findUnique({
    where: { id: parentId },
    select: { ancestorIds: true },
  });

  if (!parent) {
    throw new Error(`buildAncestorIds: parent ${parentId} not found`);
  }

  return [selfId, ...parent.ancestorIds];
}

/**
 * All category ids in the subtree rooted at `categoryId` (includes itself).
 * Uses the materialized path: any node whose `ancestorIds` contains this id
 * is somewhere below it.
 */
export async function getSubtreeCategoryIds(
  categoryId: string,
): Promise<string[]> {
  const nodes = await prisma.category.findMany({
    where: { ancestorIds: { has: categoryId } },
    select: { id: true },
  });
  return nodes.map((n) => n.id);
}

// ═══════════════════════════════════════════════════════════════════════════
// Tree reads
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Return the whole category forest as nested `CategoryNode`s (roots first).
 * One flat query, assembled in memory — cheap because the table is small.
 *
 * @param withCounts  also attach `projectCount` (subtree totals) to each node.
 */
export async function getCategoryTree(
  withCounts = false,
): Promise<CategoryNode[]> {
  const flat = await prisma.category.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  const byId = new Map<string, CategoryNode>();
  for (const c of flat) byId.set(c.id, { ...c, children: [] });

  const roots: CategoryNode[] = [];
  for (const c of flat) {
    const node = byId.get(c.id)!;
    if (c.parentId && byId.has(c.parentId)) {
      byId.get(c.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  if (withCounts) await attachProjectCounts(byId);

  return roots;
}

/**
 * Attach subtree project counts to every node in `byId`.
 * A project counts toward a node if the project's own category is that node OR
 * any of its descendants — i.e. the project's category has this node in its
 * `ancestorIds`. We compute per-leaf tagged counts once, then roll them up.
 */
async function attachProjectCounts(
  byId: Map<string, CategoryNode>,
): Promise<void> {
  // How many projects are tagged directly at each category id.
  const grouped = await prisma.project.groupBy({
    by: ["categoryId"],
    where: { categoryId: { not: null } },
    _count: { _all: true },
  });
  const directCount = new Map<string, number>();
  for (const g of grouped) {
    if (g.categoryId) directCount.set(g.categoryId, g._count._all);
  }

  // Roll each node's direct count up into all of its ancestors.
  for (const node of byId.values()) node.projectCount = 0;
  for (const [catId, count] of directCount) {
    const node = byId.get(catId);
    if (!node) continue;
    for (const ancestorId of node.ancestorIds) {
      const anc = byId.get(ancestorId);
      if (anc) anc.projectCount = (anc.projectCount ?? 0) + count;
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// Writes (admin curation)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Create a category and set its `ancestorIds` correctly.
 */
export async function createCategory(input: {
  slug: string;
  name: string;
  icon?: string | null;
  description?: string | null;
  parentId?: string | null;
  displayOrder?: number;
}): Promise<Category> {
  const parentId = input.parentId ?? null;

  // Create first to obtain the id, then patch ancestorIds (needs self id).
  const created = await prisma.category.create({
    data: {
      slug: input.slug,
      name: input.name,
      icon: input.icon ?? null,
      description: input.description ?? null,
      parentId,
      displayOrder: input.displayOrder ?? 100,
      ancestorIds: [], // filled in next
    },
  });

  const ancestorIds = await buildAncestorIds(created.id, parentId);
  return prisma.category.update({
    where: { id: created.id },
    data: { ancestorIds },
  });
}

/**
 * Move a node to a new parent (or to a root with `newParentId = null`) and
 * rewrite `ancestorIds` for the node AND every descendant.
 *
 * Guards against creating a cycle (moving a node under one of its own
 * descendants).
 */
export async function moveCategory(
  id: string,
  newParentId: string | null,
): Promise<void> {
  if (id === newParentId) {
    throw new Error("moveCategory: a category cannot be its own parent");
  }

  const node = await prisma.category.findUnique({ where: { id } });
  if (!node) throw new Error(`moveCategory: category ${id} not found`);

  // Cycle guard: the new parent must not be inside this node's subtree.
  if (newParentId) {
    const subtreeIds = await getSubtreeCategoryIds(id);
    if (subtreeIds.includes(newParentId)) {
      throw new Error("moveCategory: cannot move a node under its own descendant");
    }
  }

  const oldAncestors = node.ancestorIds; // [self, ...oldChain]
  const newAncestors = await buildAncestorIds(id, newParentId);

  // Every descendant (and the node itself) shares the `[..., self, ...oldChain]`
  // tail. Swap the old tail for the new one on each.
  const subtree = await prisma.category.findMany({
    where: { ancestorIds: { has: id } },
    select: { id: true, ancestorIds: true },
  });

  await prisma.$transaction([
    prisma.category.update({ where: { id }, data: { parentId: newParentId, ancestorIds: newAncestors } }),
    ...subtree
      .filter((d) => d.id !== id)
      .map((d) => {
        // Keep the descendant's own prefix up to & including `id`, then append
        // the node's NEW ancestor chain (minus the node id, already in prefix).
        const idx = d.ancestorIds.indexOf(id);
        const prefix = d.ancestorIds.slice(0, idx + 1); // [descendant, ..., self]
        const rebuilt = [...prefix, ...newAncestors.slice(1)];
        return prisma.category.update({
          where: { id: d.id },
          data: { ancestorIds: rebuilt },
        });
      }),
  ]);

  void oldAncestors; // (kept for readability of the swap logic above)
}
