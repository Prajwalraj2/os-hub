/**
 * Seed Script for Project Categories (the "Field" tree)
 * =====================================================
 *
 * Populates the self-referential `Category` tree that powers field-based
 * discovery on the Projects explorer:
 *
 *   Super-category (root)   Tech, Design, Productivity, Video, Business
 *     └─ Field              Web Development, Cybersecurity, DevOps, ...
 *         └─ Tool group     API Tools, Frontend Frameworks, Databases, ...
 *
 * Every node stores `ancestorIds` = [self, ...ancestors] (materialized path).
 * We create top-down, so each parent's id/ancestorIds are known before its
 * children. Idempotent: re-running upserts by slug.
 *
 * Run with: npm run seed:categories
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ═══════════════════════════════════════════════════════════════
// TREE DEFINITION  (icons are Lucide names or emoji — optional)
// ═══════════════════════════════════════════════════════════════

type SeedNode = {
  slug: string;
  name: string;
  icon?: string;
  description?: string;
  children?: SeedNode[];
};

const TREE: SeedNode[] = [
  {
    slug: "tech",
    name: "Tech",
    icon: "💻",
    description: "Software, data, and everything engineers build with",
    children: [
      {
        slug: "web-development",
        name: "Web Development",
        icon: "🌐",
        children: [
          { slug: "api-tools", name: "API Tools", icon: "🔌" },
          { slug: "frontend-frameworks", name: "Frontend Frameworks", icon: "⚛️" },
          { slug: "databases", name: "Databases", icon: "🗄️" },
          { slug: "testing-tools", name: "Testing Tools", icon: "🧪" },
        ],
      },
      { slug: "app-development", name: "App Development", icon: "📱" },
      { slug: "ai-llm", name: "AI / LLM", icon: "🤖" },
      { slug: "cybersecurity", name: "Cybersecurity", icon: "🛡️" },
      {
        slug: "devops",
        name: "DevOps",
        icon: "⚙️",
        children: [
          { slug: "infra-as-code", name: "Infra as Code", icon: "🏗️" },
          { slug: "containerization", name: "Containerization", icon: "📦" },
        ],
      },
      { slug: "game-development", name: "Game Development", icon: "🎮" },
      { slug: "web3-blockchain", name: "Web3 & Blockchain", icon: "⛓️" },
    ],
  },
  {
    slug: "design",
    name: "Design",
    icon: "🎨",
    description: "Design, prototyping, and creative tooling",
    children: [
      { slug: "ui-ux-design", name: "UI / UX Design", icon: "🖌️" },
      { slug: "graphic-design", name: "Graphic Design", icon: "🖼️" },
    ],
  },
  {
    slug: "productivity",
    name: "Productivity",
    icon: "📊",
    description: "Notes, docs, and collaboration",
    children: [{ slug: "note-taking", name: "Note-taking", icon: "📝" }],
  },
  {
    slug: "video",
    name: "Video",
    icon: "🎬",
    description: "Video editing and media production",
    children: [{ slug: "video-editing", name: "Video Editing", icon: "🎞️" }],
  },
  {
    slug: "business",
    name: "Business",
    icon: "💼",
    description: "CRM, analytics, and business operations",
    children: [{ slug: "crm", name: "CRM", icon: "🤝" }],
  },
];

// ═══════════════════════════════════════════════════════════════
// RECURSIVE UPSERT
// ═══════════════════════════════════════════════════════════════

let order = 0;

async function seedNode(
  node: SeedNode,
  parentId: string | null,
  parentAncestors: string[],
): Promise<void> {
  const displayOrder = (order += 10);

  // Upsert by slug so re-runs are safe. ancestorIds is patched after we know
  // the row's id (needed as the first element of the materialized path).
  const existing = await prisma.category.findUnique({
    where: { slug: node.slug },
    select: { id: true },
  });

  const saved = existing
    ? await prisma.category.update({
        where: { slug: node.slug },
        data: {
          name: node.name,
          icon: node.icon ?? null,
          description: node.description ?? null,
          parentId,
          displayOrder,
          ancestorIds: [existing.id, ...parentAncestors],
        },
      })
    : await (async () => {
        const created = await prisma.category.create({
          data: {
            slug: node.slug,
            name: node.name,
            icon: node.icon ?? null,
            description: node.description ?? null,
            parentId,
            displayOrder,
            ancestorIds: [],
          },
        });
        return prisma.category.update({
          where: { id: created.id },
          data: { ancestorIds: [created.id, ...parentAncestors] },
        });
      })();

  for (const child of node.children ?? []) {
    await seedNode(child, saved.id, saved.ancestorIds);
  }
}

// ═══════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════

async function main() {
  console.log("🌱 Seeding project categories (Field tree)...\n");

  try {
    for (const root of TREE) {
      await seedNode(root, null, []);
    }

    console.log("═".repeat(50));
    console.log("✅ Seed completed successfully!");
    console.log("═".repeat(50));

    const total = await prisma.category.count();
    const roots = await prisma.category.count({ where: { parentId: null } });
    console.log("\n📊 Summary:");
    console.log(`  • Total categories: ${total}`);
    console.log(`  • Super-categories (roots): ${roots}`);
  } catch (error) {
    console.error("\n❌ Seed failed:", error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
