# Events API - Postman Testing Guide

This document provides all API endpoints for testing the Open Source Events feature in Postman.

---

## Prerequisites

1. **Base URL**: `http://localhost:3000`
2. **Authentication**: Admin APIs require authentication. Login as admin first via the app.
3. **Cookie**: After login, copy the `authjs.session-token` cookie to Postman.

### Setting Up Authentication in Postman

1. Login to the app as admin at `http://localhost:3000`
2. Open browser DevTools → Application → Cookies
3. Copy the `authjs.session-token` value
4. In Postman, go to the request → Cookies → Add Cookie:
   ```
   authjs.session-token=<your-token-value>; Path=/; Domain=localhost
   ```

---

## Admin APIs (Require Authentication)

### 1. List All Events

**GET** `/api/admin/events`

Lists all events with pagination and filters.

#### Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page |
| search | string | - | Search in name, description, city, organizer |
| eventType | string | - | Filter by type: `conference`, `summit`, `hackathon`, `workshop` |
| format | string | - | Filter by format: `in-person`, `virtual`, `hybrid` |
| country | string | - | Filter by country |
| continent | string | - | Filter by continent |
| status | string | all | Filter by status: `upcoming`, `ongoing`, `past`, `all` |
| isActive | boolean | - | Filter by active status |
| isFeatured | boolean | - | Filter by featured status |
| sortBy | string | startDate | Sort field: `name`, `startDate`, `createdAt`, `country` |
| sortOrder | string | desc | Sort order: `asc`, `desc` |

#### Example Requests

```
GET http://localhost:3000/api/admin/events
GET http://localhost:3000/api/admin/events?page=1&limit=10
GET http://localhost:3000/api/admin/events?eventType=conference
GET http://localhost:3000/api/admin/events?status=upcoming&sortBy=startDate&sortOrder=asc
GET http://localhost:3000/api/admin/events?search=kubecon&continent=North America
```

#### Expected Response

```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "kubecon-na-2024",
      "name": "KubeCon North America 2024",
      "tagline": "The Cloud Native Computing Foundation's flagship conference",
      "logo": "https://example.com/logo.png",
      "websiteUrl": "https://events.linuxfoundation.org/kubecon-cloudnativecon-north-america/",
      "eventType": "conference",
      "topics": ["kubernetes", "cloud-native", "devops"],
      "startDate": "2024-11-12T00:00:00.000Z",
      "endDate": "2024-11-15T00:00:00.000Z",
      "format": "in-person",
      "city": "Salt Lake City",
      "country": "USA",
      "continent": "North America",
      "pricingType": "paid",
      "priceRange": "$999-$2199",
      "organizerName": "CNCF",
      "isFeatured": true,
      "isActive": true,
      "createdAt": "2024-03-25T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

---

### 2. Create Event

**POST** `/api/admin/events`

Creates a new event.

#### Headers

```
Content-Type: application/json
```

#### Request Body

```json
{
  "name": "KubeCon North America 2024",
  "slug": "kubecon-na-2024",
  "tagline": "The Cloud Native Computing Foundation's flagship conference",
  "description": "KubeCon + CloudNativeCon gathers adopters and technologists from leading open source and cloud native communities.",
  "logo": "https://events.linuxfoundation.org/wp-content/uploads/2024/02/kubecon-na-2024-logo.svg",
  "bannerImage": "https://events.linuxfoundation.org/wp-content/uploads/2024/02/kubecon-banner.jpg",
  "websiteUrl": "https://events.linuxfoundation.org/kubecon-cloudnativecon-north-america/",
  "eventType": "conference",
  "topics": ["kubernetes", "cloud-native", "devops", "containers"],
  "audienceLevel": "all",
  "startDate": "2024-11-12",
  "endDate": "2024-11-15",
  "timezone": "America/Denver",
  "cfpDeadline": "2024-06-09",
  "cfpUrl": "https://events.linuxfoundation.org/kubecon-cloudnativecon-north-america/program/cfp/",
  "registrationDeadline": "2024-11-11",
  "earlyBirdDeadline": "2024-09-13",
  "format": "in-person",
  "venue": "Salt Palace Convention Center",
  "city": "Salt Lake City",
  "country": "USA",
  "continent": "North America",
  "registrationUrl": "https://events.linuxfoundation.org/kubecon-cloudnativecon-north-america/register/",
  "pricingType": "paid",
  "priceRange": "$999-$2199",
  "organizerName": "Cloud Native Computing Foundation",
  "organizerLogo": "https://www.cncf.io/wp-content/uploads/2022/07/cncf-color-bg.svg",
  "organizerUrl": "https://www.cncf.io/",
  "isFeatured": true,
  "isActive": true
}
```

#### Minimal Request Body (Required Fields Only)

```json
{
  "name": "Test Conference 2024",
  "slug": "test-conference-2024"
}
```

#### Expected Response

```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "kubecon-na-2024",
    "name": "KubeCon North America 2024",
    ...
  },
  "message": "Event created successfully"
}
```

---

### 3. Get Event by ID

**GET** `/api/admin/events/{id}`

Gets a single event by its ID.

#### Example Request

```
GET http://localhost:3000/api/admin/events/clxx123456789
```

#### Expected Response

```json
{
  "success": true,
  "data": {
    "id": "clxx123456789",
    "slug": "kubecon-na-2024",
    "name": "KubeCon North America 2024",
    "tagline": "The Cloud Native Computing Foundation's flagship conference",
    "description": "...",
    "logo": "...",
    "bannerImage": "...",
    "websiteUrl": "...",
    "eventType": "conference",
    "topics": ["kubernetes", "cloud-native"],
    "audienceLevel": "all",
    "startDate": "2024-11-12T00:00:00.000Z",
    "endDate": "2024-11-15T00:00:00.000Z",
    "timezone": "America/Denver",
    "cfpDeadline": "2024-06-09T00:00:00.000Z",
    "cfpUrl": "...",
    "registrationDeadline": "2024-11-11T00:00:00.000Z",
    "earlyBirdDeadline": "2024-09-13T00:00:00.000Z",
    "format": "in-person",
    "venue": "Salt Palace Convention Center",
    "city": "Salt Lake City",
    "country": "USA",
    "continent": "North America",
    "virtualPlatform": null,
    "registrationUrl": "...",
    "pricingType": "paid",
    "priceRange": "$999-$2199",
    "organizerName": "Cloud Native Computing Foundation",
    "organizerLogo": "...",
    "organizerUrl": "...",
    "isFeatured": true,
    "isActive": true,
    "createdAt": "2024-03-25T10:00:00.000Z",
    "updatedAt": "2024-03-25T10:00:00.000Z"
  }
}
```

---

### 4. Update Event

**PUT** `/api/admin/events/{id}`

Updates an existing event. Only include fields you want to update.

#### Headers

```
Content-Type: application/json
```

#### Example Request - Update Basic Info

```
PUT http://localhost:3000/api/admin/events/clxx123456789
```

```json
{
  "name": "KubeCon NA 2024 - Updated",
  "tagline": "Updated tagline"
}
```

#### Example Request - Update Dates

```json
{
  "startDate": "2024-11-13",
  "endDate": "2024-11-16"
}
```

#### Example Request - Toggle Featured/Active

```json
{
  "isFeatured": false,
  "isActive": false
}
```

#### Example Request - Update Topics

```json
{
  "topics": ["kubernetes", "cloud-native", "devops", "security", "ai-ml"]
}
```

#### Expected Response

```json
{
  "success": true,
  "data": {
    "id": "clxx123456789",
    "name": "KubeCon NA 2024 - Updated",
    ...
  },
  "message": "Event updated successfully"
}
```

---

### 5. Delete Event

**DELETE** `/api/admin/events/{id}`

Deletes an event permanently.

#### Example Request

```
DELETE http://localhost:3000/api/admin/events/clxx123456789
```

#### Expected Response

```json
{
  "success": true,
  "message": "Event deleted successfully"
}
```

---

### 6. Get Table Column Configuration (Admin)

**GET** `/api/admin/events/settings`

Gets the current table column configuration for the events table.

#### Example Request

```
GET http://localhost:3000/api/admin/events/settings
```

#### Expected Response

```json
{
  "success": true,
  "data": {
    "columns": [
      { "field": "name", "label": "Event Name", "visible": true, "width": "200px" },
      { "field": "description", "label": "Description", "visible": true, "width": "300px" },
      { "field": "country", "label": "Country", "visible": true, "width": "120px" },
      { "field": "websiteUrl", "label": "Website", "visible": true, "width": "100px" },
      { "field": "city", "label": "City", "visible": false, "width": "120px" },
      { "field": "startDate", "label": "Start Date", "visible": false, "width": "120px" },
      { "field": "endDate", "label": "End Date", "visible": false, "width": "120px" },
      { "field": "eventType", "label": "Type", "visible": false, "width": "100px" },
      { "field": "format", "label": "Format", "visible": false, "width": "100px" },
      { "field": "pricingType", "label": "Pricing", "visible": false, "width": "80px" },
      { "field": "priceRange", "label": "Price Range", "visible": false, "width": "120px" },
      { "field": "organizerName", "label": "Organizer", "visible": false, "width": "150px" },
      { "field": "continent", "label": "Continent", "visible": false, "width": "120px" },
      { "field": "topics", "label": "Topics", "visible": false, "width": "200px" },
      { "field": "audienceLevel", "label": "Audience", "visible": false, "width": "100px" },
      { "field": "venue", "label": "Venue", "visible": false, "width": "150px" },
      { "field": "cfpDeadline", "label": "CFP Deadline", "visible": false, "width": "120px" },
      { "field": "registrationDeadline", "label": "Reg. Deadline", "visible": false, "width": "120px" }
    ]
  }
}
```

---

### 7. Update Table Column Configuration

**PUT** `/api/admin/events/settings`

Updates the table column configuration. This controls which columns are visible on the public events table and their order.

#### Headers

```
Content-Type: application/json
```

#### Example Request - Show More Columns

```
PUT http://localhost:3000/api/admin/events/settings
```

```json
{
  "columns": [
    { "field": "name", "label": "Event Name", "visible": true, "width": "200px" },
    { "field": "description", "label": "Description", "visible": true, "width": "300px" },
    { "field": "startDate", "label": "Start Date", "visible": true, "width": "120px" },
    { "field": "endDate", "label": "End Date", "visible": true, "width": "120px" },
    { "field": "country", "label": "Country", "visible": true, "width": "120px" },
    { "field": "city", "label": "City", "visible": true, "width": "120px" },
    { "field": "websiteUrl", "label": "Website", "visible": true, "width": "100px" },
    { "field": "eventType", "label": "Type", "visible": false, "width": "100px" },
    { "field": "format", "label": "Format", "visible": false, "width": "100px" },
    { "field": "pricingType", "label": "Pricing", "visible": false, "width": "80px" },
    { "field": "priceRange", "label": "Price Range", "visible": false, "width": "120px" },
    { "field": "organizerName", "label": "Organizer", "visible": false, "width": "150px" },
    { "field": "continent", "label": "Continent", "visible": false, "width": "120px" },
    { "field": "topics", "label": "Topics", "visible": false, "width": "200px" },
    { "field": "audienceLevel", "label": "Audience", "visible": false, "width": "100px" },
    { "field": "venue", "label": "Venue", "visible": false, "width": "150px" },
    { "field": "cfpDeadline", "label": "CFP Deadline", "visible": false, "width": "120px" },
    { "field": "registrationDeadline", "label": "Reg. Deadline", "visible": false, "width": "120px" }
  ]
}
```

#### Expected Response

```json
{
  "success": true,
  "data": {
    "columns": [...]
  },
  "message": "Table configuration updated successfully"
}
```

---

## Public APIs (No Authentication Required)

### 8. List Events (Public)

**GET** `/api/events`

Lists all active events with pagination and filters.

#### Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page |
| search | string | - | Search in name, description, city, country, organizer |
| eventType | string | - | Filter by type |
| format | string | - | Filter by format |
| country | string | - | Filter by country |
| continent | string | - | Filter by continent |
| topic | string | - | Filter by topic (single topic) |
| pricingType | string | - | Filter by pricing type |
| status | string | all | Filter by status: `upcoming`, `ongoing`, `past`, `all` |
| sortBy | string | startDate | Sort field: `name`, `startDate`, `country` |
| sortOrder | string | asc | Sort order: `asc`, `desc` |

#### Example Requests

```
GET http://localhost:3000/api/events
GET http://localhost:3000/api/events?status=upcoming
GET http://localhost:3000/api/events?eventType=conference&continent=Europe
GET http://localhost:3000/api/events?topic=kubernetes&format=in-person
GET http://localhost:3000/api/events?search=devops&pricingType=free
GET http://localhost:3000/api/events?page=2&limit=10&sortBy=name&sortOrder=asc
```

#### Expected Response

```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "kubecon-na-2024",
      "name": "KubeCon North America 2024",
      "tagline": "...",
      "description": "...",
      "logo": "...",
      "websiteUrl": "...",
      "eventType": "conference",
      "topics": ["kubernetes", "cloud-native"],
      "audienceLevel": "all",
      "startDate": "2024-11-12T00:00:00.000Z",
      "endDate": "2024-11-15T00:00:00.000Z",
      "format": "in-person",
      "venue": "Salt Palace Convention Center",
      "city": "Salt Lake City",
      "country": "USA",
      "continent": "North America",
      "pricingType": "paid",
      "priceRange": "$999-$2199",
      "organizerName": "CNCF",
      "cfpDeadline": "2024-06-09T00:00:00.000Z",
      "cfpUrl": "...",
      "registrationDeadline": "2024-11-11T00:00:00.000Z",
      "registrationUrl": "...",
      "isFeatured": true
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

---

### 9. Get Event by Slug (Public)

**GET** `/api/events/{slug}`

Gets a single active event by its slug.

#### Example Request

```
GET http://localhost:3000/api/events/kubecon-na-2024
```

#### Expected Response

```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "kubecon-na-2024",
    "name": "KubeCon North America 2024",
    "tagline": "...",
    "description": "...",
    "logo": "...",
    "bannerImage": "...",
    "websiteUrl": "...",
    "eventType": "conference",
    "topics": ["kubernetes", "cloud-native", "devops"],
    "audienceLevel": "all",
    "startDate": "2024-11-12T00:00:00.000Z",
    "endDate": "2024-11-15T00:00:00.000Z",
    "timezone": "America/Denver",
    "cfpDeadline": "2024-06-09T00:00:00.000Z",
    "cfpUrl": "...",
    "registrationDeadline": "2024-11-11T00:00:00.000Z",
    "earlyBirdDeadline": "2024-09-13T00:00:00.000Z",
    "format": "in-person",
    "venue": "Salt Palace Convention Center",
    "city": "Salt Lake City",
    "country": "USA",
    "continent": "North America",
    "virtualPlatform": null,
    "registrationUrl": "...",
    "pricingType": "paid",
    "priceRange": "$999-$2199",
    "organizerName": "Cloud Native Computing Foundation",
    "organizerLogo": "...",
    "organizerUrl": "...",
    "isFeatured": true,
    "isActive": true,
    "createdAt": "2024-03-25T10:00:00.000Z",
    "updatedAt": "2024-03-25T10:00:00.000Z"
  }
}
```

---

### 10. Get Event Statistics

**GET** `/api/events/stats`

Gets aggregate statistics about all active events.

#### Example Request

```
GET http://localhost:3000/api/events/stats
```

#### Expected Response

```json
{
  "success": true,
  "data": {
    "total": 25,
    "upcoming": 15,
    "ongoing": 2,
    "past": 8,
    "byType": {
      "conference": 12,
      "summit": 5,
      "hackathon": 4,
      "workshop": 4
    },
    "byContinent": {
      "North America": 10,
      "Europe": 8,
      "Asia": 5,
      "Oceania": 2
    },
    "byFormat": {
      "in-person": 15,
      "virtual": 5,
      "hybrid": 5
    }
  }
}
```

---

### 11. Get Table Configuration (Public)

**GET** `/api/events/table-config`

Gets the visible columns configuration for the public events table.

#### Example Request

```
GET http://localhost:3000/api/events/table-config
```

#### Expected Response

```json
{
  "success": true,
  "data": {
    "columns": [
      { "field": "name", "label": "Event Name", "visible": true, "width": "200px" },
      { "field": "description", "label": "Description", "visible": true, "width": "300px" },
      { "field": "country", "label": "Country", "visible": true, "width": "120px" },
      { "field": "websiteUrl", "label": "Website", "visible": true, "width": "100px" }
    ]
  }
}
```

**Note**: This endpoint only returns columns where `visible: true`.

---

## Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "error": "Name and slug are required"
}
```

### 401 Unauthorized

```json
{
  "success": false,
  "error": "Unauthorized",
  "message": "You must be logged in to access this resource"
}
```

### 403 Forbidden

```json
{
  "success": false,
  "error": "Forbidden",
  "message": "You do not have admin privileges"
}
```

### 404 Not Found

```json
{
  "success": false,
  "error": "Event not found"
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "error": "Failed to fetch events"
}
```

---

## Testing Workflow

### Step 1: Create Test Events

1. Create a conference event (full payload)
2. Create a summit event (minimal payload)
3. Create a hackathon event
4. Create a workshop event

### Step 2: Test List & Filters

1. List all events
2. Filter by event type
3. Filter by status (upcoming/ongoing/past)
4. Filter by continent
5. Search by name
6. Test pagination

### Step 3: Test Update Operations

1. Update event name
2. Update dates
3. Toggle featured status
4. Toggle active status

### Step 4: Test Table Configuration

1. Get default configuration
2. Update visible columns
3. Reorder columns
4. Verify public API returns only visible columns

### Step 5: Test Public APIs

1. List events (should only show active)
2. Get event by slug
3. Get statistics
4. Get table config

### Step 6: Cleanup

1. Delete test events

---

## Sample Events for Testing

### Conference Event

```json
{
  "name": "KubeCon Europe 2024",
  "slug": "kubecon-eu-2024",
  "tagline": "The Cloud Native Computing Foundation's flagship conference",
  "description": "Join thousands of cloud native enthusiasts in Paris for KubeCon + CloudNativeCon Europe 2024.",
  "websiteUrl": "https://events.linuxfoundation.org/kubecon-cloudnativecon-europe/",
  "eventType": "conference",
  "topics": ["kubernetes", "cloud-native", "devops"],
  "audienceLevel": "all",
  "startDate": "2024-03-19",
  "endDate": "2024-03-22",
  "format": "in-person",
  "city": "Paris",
  "country": "France",
  "continent": "Europe",
  "pricingType": "paid",
  "priceRange": "€999-€1999",
  "organizerName": "CNCF",
  "isFeatured": true
}
```

### Virtual Hackathon

```json
{
  "name": "Open Source Hack 2024",
  "slug": "open-source-hack-2024",
  "tagline": "48 hours of open source innovation",
  "description": "A global virtual hackathon focused on contributing to open source projects.",
  "websiteUrl": "https://example.com/oshack",
  "eventType": "hackathon",
  "topics": ["open-source", "web", "ai-ml"],
  "audienceLevel": "all",
  "startDate": "2024-06-15",
  "endDate": "2024-06-17",
  "format": "virtual",
  "virtualPlatform": "Discord",
  "pricingType": "free",
  "priceRange": "Free",
  "organizerName": "Open Source Foundation",
  "isFeatured": false
}
```

### Workshop

```json
{
  "name": "Kubernetes Security Workshop",
  "slug": "k8s-security-workshop-2024",
  "tagline": "Hands-on security training for Kubernetes",
  "description": "Learn to secure your Kubernetes clusters with hands-on exercises.",
  "websiteUrl": "https://example.com/k8s-security",
  "eventType": "workshop",
  "topics": ["kubernetes", "security"],
  "audienceLevel": "intermediate",
  "startDate": "2024-07-10",
  "endDate": "2024-07-10",
  "format": "hybrid",
  "city": "San Francisco",
  "country": "USA",
  "continent": "North America",
  "virtualPlatform": "Zoom",
  "pricingType": "paid",
  "priceRange": "$299",
  "organizerName": "SecureK8s",
  "isFeatured": false
}
```
