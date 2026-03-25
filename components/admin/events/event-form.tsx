"use client";

/**
 * Event Form Component
 * 
 * Reusable form for creating and editing events.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  EVENT_TYPES,
  EVENT_FORMATS,
  PRICING_TYPES,
  AUDIENCE_LEVELS,
  CONTINENTS,
} from "@/lib/types/events";

interface Event {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  logo: string | null;
  bannerImage: string | null;
  websiteUrl: string | null;
  eventType: string | null;
  topics: string[];
  audienceLevel: string | null;
  startDate: string | null;
  endDate: string | null;
  timezone: string | null;
  cfpDeadline: string | null;
  cfpUrl: string | null;
  registrationDeadline: string | null;
  earlyBirdDeadline: string | null;
  format: string | null;
  venue: string | null;
  city: string | null;
  country: string | null;
  continent: string | null;
  virtualPlatform: string | null;
  registrationUrl: string | null;
  pricingType: string | null;
  priceRange: string | null;
  organizerName: string | null;
  organizerLogo: string | null;
  organizerUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
}

interface EventFormProps {
  event?: Event;
  mode: "create" | "edit";
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatDateForInput(date: string | null): string {
  if (!date) return "";
  try {
    return new Date(date).toISOString().split("T")[0];
  } catch {
    return "";
  }
}

export function EventForm({ event, mode }: EventFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: event?.name || "",
    slug: event?.slug || "",
    tagline: event?.tagline || "",
    description: event?.description || "",
    logo: event?.logo || "",
    bannerImage: event?.bannerImage || "",
    websiteUrl: event?.websiteUrl || "",
    eventType: event?.eventType || "",
    topics: event?.topics?.join(", ") || "",
    audienceLevel: event?.audienceLevel || "",
    startDate: formatDateForInput(event?.startDate || null),
    endDate: formatDateForInput(event?.endDate || null),
    timezone: event?.timezone || "",
    cfpDeadline: formatDateForInput(event?.cfpDeadline || null),
    cfpUrl: event?.cfpUrl || "",
    registrationDeadline: formatDateForInput(event?.registrationDeadline || null),
    earlyBirdDeadline: formatDateForInput(event?.earlyBirdDeadline || null),
    format: event?.format || "",
    venue: event?.venue || "",
    city: event?.city || "",
    country: event?.country || "",
    continent: event?.continent || "",
    virtualPlatform: event?.virtualPlatform || "",
    registrationUrl: event?.registrationUrl || "",
    pricingType: event?.pricingType || "",
    priceRange: event?.priceRange || "",
    organizerName: event?.organizerName || "",
    organizerLogo: event?.organizerLogo || "",
    organizerUrl: event?.organizerUrl || "",
    isFeatured: event?.isFeatured || false,
    isActive: event?.isActive ?? true,
  });

  const handleNameChange = (name: string) => {
    setFormData((prev) => ({
      ...prev,
      name,
      slug: mode === "create" && !prev.slug ? generateSlug(name) : prev.slug,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        topics: formData.topics
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        eventType: formData.eventType || null,
        audienceLevel: formData.audienceLevel || null,
        format: formData.format || null,
        continent: formData.continent || null,
        pricingType: formData.pricingType || null,
        startDate: formData.startDate || null,
        endDate: formData.endDate || null,
        cfpDeadline: formData.cfpDeadline || null,
        registrationDeadline: formData.registrationDeadline || null,
        earlyBirdDeadline: formData.earlyBirdDeadline || null,
      };

      const url =
        mode === "create"
          ? "/api/admin/events"
          : `/api/admin/events/${event?.id}`;

      const response = await fetch(url, {
        method: mode === "create" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save event");
      }

      router.push("/admin/events/list");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Basic Information */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Basic Information</h2>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Event Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="KubeCon North America 2024"
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="slug">Slug *</Label>
            <Input
              id="slug"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="kubecon-na-2024"
              required
            />
            <p className="text-xs text-slate-500">
              URL-friendly identifier. Will be used in /events/{formData.slug || "slug"}
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="tagline">Tagline</Label>
            <Input
              id="tagline"
              value={formData.tagline}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              placeholder="The Cloud Native Computing Foundation's flagship conference"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed description of the event..."
              rows={4}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="logo">Logo URL</Label>
              <Input
                id="logo"
                type="url"
                value={formData.logo}
                onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                placeholder="https://example.com/logo.png"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="websiteUrl">Website URL</Label>
              <Input
                id="websiteUrl"
                type="url"
                value={formData.websiteUrl}
                onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                placeholder="https://example.com/event"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Type & Category */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Type & Category</h2>
        <div className="grid gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="eventType">Event Type</Label>
              <Select
                value={formData.eventType}
                onValueChange={(value) => setFormData({ ...formData, eventType: value === "none" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {EVENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="audienceLevel">Audience Level</Label>
              <Select
                value={formData.audienceLevel}
                onValueChange={(value) => setFormData({ ...formData, audienceLevel: value === "none" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {AUDIENCE_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="topics">Topics (comma-separated)</Label>
            <Input
              id="topics"
              value={formData.topics}
              onChange={(e) => setFormData({ ...formData, topics: e.target.value })}
              placeholder="kubernetes, cloud-native, devops"
            />
          </div>
        </div>
      </div>

      {/* Date & Time */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Date & Time</h2>
        <div className="grid gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Input
              id="timezone"
              value={formData.timezone}
              onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
              placeholder="America/Los_Angeles"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="cfpDeadline">CFP Deadline</Label>
              <Input
                id="cfpDeadline"
                type="date"
                value={formData.cfpDeadline}
                onChange={(e) => setFormData({ ...formData, cfpDeadline: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="cfpUrl">CFP URL</Label>
              <Input
                id="cfpUrl"
                type="url"
                value={formData.cfpUrl}
                onChange={(e) => setFormData({ ...formData, cfpUrl: e.target.value })}
                placeholder="https://example.com/cfp"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="registrationDeadline">Registration Deadline</Label>
              <Input
                id="registrationDeadline"
                type="date"
                value={formData.registrationDeadline}
                onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="earlyBirdDeadline">Early Bird Deadline</Label>
              <Input
                id="earlyBirdDeadline"
                type="date"
                value={formData.earlyBirdDeadline}
                onChange={(e) => setFormData({ ...formData, earlyBirdDeadline: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Location</h2>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="format">Format</Label>
            <Select
              value={formData.format}
              onValueChange={(value) => setFormData({ ...formData, format: value === "none" ? "" : value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {EVENT_FORMATS.map((format) => (
                  <SelectItem key={format} value={format}>
                    {format === "in-person" ? "In-Person" : format.charAt(0).toUpperCase() + format.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="venue">Venue</Label>
            <Input
              id="venue"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              placeholder="Salt Palace Convention Center"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="Salt Lake City"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                placeholder="USA"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="continent">Continent</Label>
              <Select
                value={formData.continent}
                onValueChange={(value) => setFormData({ ...formData, continent: value === "none" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select continent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {CONTINENTS.map((continent) => (
                    <SelectItem key={continent} value={continent}>
                      {continent}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="virtualPlatform">Virtual Platform</Label>
              <Input
                id="virtualPlatform"
                value={formData.virtualPlatform}
                onChange={(e) => setFormData({ ...formData, virtualPlatform: e.target.value })}
                placeholder="Zoom, Hopin, YouTube"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Registration & Pricing */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Registration & Pricing</h2>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="registrationUrl">Registration URL</Label>
            <Input
              id="registrationUrl"
              type="url"
              value={formData.registrationUrl}
              onChange={(e) => setFormData({ ...formData, registrationUrl: e.target.value })}
              placeholder="https://example.com/register"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="pricingType">Pricing Type</Label>
              <Select
                value={formData.pricingType}
                onValueChange={(value) => setFormData({ ...formData, pricingType: value === "none" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select pricing" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {PRICING_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="priceRange">Price Range</Label>
              <Input
                id="priceRange"
                value={formData.priceRange}
                onChange={(e) => setFormData({ ...formData, priceRange: e.target.value })}
                placeholder="$999-$2199, Free, etc."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Organizer */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Organizer</h2>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="organizerName">Organizer Name</Label>
            <Input
              id="organizerName"
              value={formData.organizerName}
              onChange={(e) => setFormData({ ...formData, organizerName: e.target.value })}
              placeholder="Cloud Native Computing Foundation"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="organizerLogo">Organizer Logo URL</Label>
              <Input
                id="organizerLogo"
                type="url"
                value={formData.organizerLogo}
                onChange={(e) => setFormData({ ...formData, organizerLogo: e.target.value })}
                placeholder="https://example.com/org-logo.png"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="organizerUrl">Organizer Website</Label>
              <Input
                id="organizerUrl"
                type="url"
                value={formData.organizerUrl}
                onChange={(e) => setFormData({ ...formData, organizerUrl: e.target.value })}
                placeholder="https://cncf.io"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Visibility */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Visibility</h2>
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isActive: checked === true })
              }
            />
            <Label htmlFor="isActive" className="font-normal">
              Active (visible on public site)
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isFeatured"
              checked={formData.isFeatured}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isFeatured: checked === true })
              }
            />
            <Label htmlFor="isFeatured" className="font-normal">
              Featured (highlighted on homepage)
            </Label>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} className="bg-amber-600 hover:bg-amber-700">
          {isSubmitting
            ? "Saving..."
            : mode === "create"
            ? "Create Event"
            : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
