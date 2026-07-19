"use client";

/**
 * Upcoming Deadlines Component
 * 
 * Shows upcoming program application deadlines with countdown.
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ExternalLink, DollarSign } from "lucide-react";
import Link from "next/link";

interface Deadline {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  logo: string | null;
  primaryColor: string | null;
  applicationCloseDate: string | null;
  daysLeft: number | null;
  isPaid: boolean;
  stipendMin: number | null;
  stipendMax: number | null;
  stipendCurrency: string | null;
}

interface UpcomingDeadlinesProps {
  deadlines: Deadline[];
}

export function UpcomingDeadlines({ deadlines }: UpcomingDeadlinesProps) {
  if (deadlines.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            Upcoming Deadlines
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
            <p className="font-medium">No upcoming deadlines</p>
            <p className="text-sm mt-1">Check back later for program applications</p>
            <Button variant="outline" size="sm" className="mt-4" asChild>
              <Link href="/programs">Browse All Programs</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getUrgencyColor = (daysLeft: number | null) => {
    if (daysLeft === null) return "bg-muted text-foreground";
    if (daysLeft <= 3) return "bg-red-500/10 text-red-700 dark:text-red-400";
    if (daysLeft <= 7) return "bg-orange-500/10 text-orange-700 dark:text-orange-400";
    if (daysLeft <= 14) return "bg-yellow-500/10 text-yellow-700";
    return "bg-green-500/10 text-green-700 dark:text-green-400";
  };

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            Upcoming Deadlines
          </CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/programs" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
              View all
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {deadlines.map((deadline) => (
          <Link 
            key={deadline.id} 
            href={`/programs/${deadline.slug}`}
            className="block"
          >
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group">
              {/* Program Logo */}
              <div 
                className="h-10 w-10 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
                style={{ backgroundColor: deadline.primaryColor || "#6366f1" }}
              >
                {deadline.shortName?.[0] || deadline.name[0]}
              </div>
              
              {/* Program Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground truncate">
                    {deadline.shortName || deadline.name}
                  </p>
                  {deadline.isPaid && (
                    <Badge variant="secondary" className="bg-green-500/10 text-green-700 dark:text-green-400 text-xs">
                      <DollarSign className="h-3 w-3 mr-0.5" />
                      Paid
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                  <Clock className="h-3 w-3" />
                  {deadline.applicationCloseDate && (
                    <span>
                      {new Date(deadline.applicationCloseDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Days Left Badge */}
              <Badge className={`${getUrgencyColor(deadline.daysLeft)} shrink-0`}>
                {deadline.daysLeft !== null ? (
                  deadline.daysLeft === 0 ? "Today!" :
                  deadline.daysLeft === 1 ? "1 day" :
                  `${deadline.daysLeft} days`
                ) : "TBD"}
              </Badge>
              
              <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}

