/**
 * Create New Proprietary Tool Page
 */

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProprietaryToolForm } from "@/components/admin/alternatives/proprietary-tool-form";

export default function NewProprietaryToolPage() {
  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/admin/alternatives" className="hover:text-slate-700">
          Alternatives
        </Link>
        <span>/</span>
        <Link href="/admin/alternatives/proprietary" className="hover:text-slate-700">
          Proprietary Tools
        </Link>
        <span>/</span>
        <span className="text-slate-900">New</span>
      </nav>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add Proprietary Tool</h1>
        <p className="text-slate-500">Add a commercial tool that has open source alternatives</p>
      </div>

      {/* Form */}
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Tool Details</CardTitle>
          <CardDescription>
            Proprietary tools are commercial software like Postman, Slack, Figma, etc.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProprietaryToolForm mode="create" />
        </CardContent>
      </Card>
    </div>
  );
}
