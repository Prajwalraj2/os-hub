/**
 * Admin Categories Page
 *
 * Manage the self-referential Field/Category tree that powers field-based
 * discovery on the Projects explorer: create, rename, reorder, nest, move and
 * delete categories at any depth.
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCategoryTree, buildCategoryOptions } from "@/lib/services/category";
import { prisma } from "@/lib/prisma";
import { CategoryTreeEditor } from "@/components/admin/categories/category-tree-editor";

export default async function AdminCategoriesPage() {
  const [tree, flat] = await Promise.all([
    getCategoryTree(true), // nested, with subtree project counts
    prisma.category.findMany({
      select: { id: true, name: true, parentId: true },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  const moveOptions = buildCategoryOptions(flat);
  const totalCount = flat.length;
  const rootCount = flat.filter((c) => c.parentId === null).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Fields &amp; Categories</h1>
        <p className="text-muted-foreground">
          The tree users browse on the Projects explorer. Super-categories are the
          top level; nest fields and tool-groups underneath to any depth.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 max-w-md">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total categories</p>
          <p className="text-2xl font-bold text-foreground">{totalCount}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">Super-categories (roots)</p>
          <p className="text-2xl font-bold text-foreground">{rootCount}</p>
        </div>
      </div>

      {/* Tree editor */}
      <Card>
        <CardHeader>
          <CardTitle>Category Tree</CardTitle>
          <CardDescription>
            Add a super-category, then nest fields and tool-groups. Project counts
            show the whole subtree.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryTreeEditor tree={tree} moveOptions={moveOptions} />
        </CardContent>
      </Card>
    </div>
  );
}
