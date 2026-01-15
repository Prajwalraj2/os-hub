/**
 * Alerts Page
 * 
 * Manage notification alerts for new issues matching criteria.
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AlertsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Alerts 🔔</h1>
          <p className="text-gray-600 mt-1">
            Get notified when new issues match your criteria.
          </p>
        </div>
        <Button>Create Alert</Button>
      </div>

      {/* Empty State */}
      <Card>
        <CardHeader>
          <CardTitle>No alerts set up</CardTitle>
          <CardDescription>
            Create alerts to get notified about new issues.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12">
            <div className="text-6xl mb-4">🔔</div>
            <p className="text-gray-500 text-center mb-4 max-w-md">
              Set up alerts for specific languages, labels, or projects. 
              We&apos;ll notify you when matching issues appear.
            </p>
            <Button variant="outline">Create Your First Alert</Button>
          </div>
        </CardContent>
      </Card>

      {/* How Alerts Work */}
      <Card>
        <CardHeader>
          <CardTitle>How Alerts Work</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4">
              <div className="text-3xl mb-2">1️⃣</div>
              <h3 className="font-semibold">Set Criteria</h3>
              <p className="text-sm text-gray-500">
                Choose languages, labels, and projects
              </p>
            </div>
            <div className="text-center p-4">
              <div className="text-3xl mb-2">2️⃣</div>
              <h3 className="font-semibold">We Monitor</h3>
              <p className="text-sm text-gray-500">
                We check for new matching issues hourly
              </p>
            </div>
            <div className="text-center p-4">
              <div className="text-3xl mb-2">3️⃣</div>
              <h3 className="font-semibold">Get Notified</h3>
              <p className="text-sm text-gray-500">
                Receive email or in-app notifications
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

