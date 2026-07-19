# Resources API - Postman Testing Guide

This document provides all API endpoints for testing Company Portals, Communities, and Blogs/News features in Postman.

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

# Section 1: Company Portals

## Admin APIs (Require Authentication)

### 1.1 List All Company Portals (Admin)

**GET** `/api/admin/company-portals`

Lists all company portals with optional filters.

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| search | string | Search in name, notable projects |
| isActive | boolean | Filter by active status |

#### Example Requests

```
GET http://localhost:3000/api/admin/company-portals
GET http://localhost:3000/api/admin/company-portals?search=google
GET http://localhost:3000/api/admin/company-portals?isActive=true
```

#### Expected Response

```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "google",
      "name": "Google",
      "logo": "https://opensource.google/images/logo.png",
      "portalUrl": "https://opensource.google/",
      "notableProjects": "Kubernetes, TensorFlow, Angular, Go",
      "description": "Google's open source portal",
      "displayOrder": 1,
      "isActive": true,
      "createdAt": "2024-03-25T10:00:00.000Z",
      "updatedAt": "2024-03-25T10:00:00.000Z"
    }
  ]
}
```

---

### 1.2 Create Company Portal

**POST** `/api/admin/company-portals`

Creates a new company portal.

#### Headers

```
Content-Type: application/json
```

#### Request Body

```json
{
  "name": "Google",
  "slug": "google",
  "logo": "https://opensource.google/images/logo.png",
  "portalUrl": "https://opensource.google/",
  "notableProjects": "Kubernetes, TensorFlow, Angular, Go",
  "description": "Google's open source portal featuring thousands of projects",
  "displayOrder": 1,
  "isActive": true
}
```

#### Minimal Request Body (Required Fields Only)

```json
{
  "name": "Google",
  "slug": "google",
  "portalUrl": "https://opensource.google/"
}
```

#### Expected Response

```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "google",
    "name": "Google",
    ...
  },
  "message": "Company portal created successfully"
}
```

---

### 1.3 Get Company Portal by ID

**GET** `/api/admin/company-portals/{id}`

#### Example Request

```
GET http://localhost:3000/api/admin/company-portals/clxx123456789
```

#### Expected Response

```json
{
  "success": true,
  "data": {
    "id": "clxx123456789",
    "slug": "google",
    "name": "Google",
    "logo": "https://opensource.google/images/logo.png",
    "portalUrl": "https://opensource.google/",
    "notableProjects": "Kubernetes, TensorFlow, Angular, Go",
    "description": "Google's open source portal",
    "displayOrder": 1,
    "isActive": true,
    "createdAt": "2024-03-25T10:00:00.000Z",
    "updatedAt": "2024-03-25T10:00:00.000Z"
  }
}
```

---

### 1.4 Update Company Portal

**PUT** `/api/admin/company-portals/{id}`

#### Headers

```
Content-Type: application/json
```

#### Example Request

```
PUT http://localhost:3000/api/admin/company-portals/clxx123456789
```

```json
{
  "notableProjects": "Kubernetes, TensorFlow, Angular, Go, Flutter",
  "displayOrder": 2
}
```

#### Expected Response

```json
{
  "success": true,
  "data": { ... },
  "message": "Company portal updated successfully"
}
```

---

### 1.5 Delete Company Portal

**DELETE** `/api/admin/company-portals/{id}`

#### Example Request

```
DELETE http://localhost:3000/api/admin/company-portals/clxx123456789
```

#### Expected Response

```json
{
  "success": true,
  "message": "Company portal deleted successfully"
}
```

---

## Public API (No Authentication Required)

### 1.6 List Company Portals (Public)

**GET** `/api/company-portals`

Lists all active company portals.

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| search | string | Search in name, notable projects |

#### Example Requests

```
GET http://localhost:3000/api/company-portals
GET http://localhost:3000/api/company-portals?search=microsoft
```

#### Expected Response

```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "google",
      "name": "Google",
      "logo": "https://opensource.google/images/logo.png",
      "portalUrl": "https://opensource.google/",
      "notableProjects": "Kubernetes, TensorFlow, Angular, Go",
      "description": "Google's open source portal"
    }
  ]
}
```

---

# Section 2: Communities

## Admin APIs (Require Authentication)

### 2.1 List All Communities (Admin)

**GET** `/api/admin/communities`

Lists all communities with optional filters.

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| search | string | Search in name, description |
| platform | string | Filter by platform: `reddit`, `discord`, `slack`, `forum`, `telegram`, `matrix`, `other` |
| isActive | boolean | Filter by active status |

#### Example Requests

```
GET http://localhost:3000/api/admin/communities
GET http://localhost:3000/api/admin/communities?platform=reddit
GET http://localhost:3000/api/admin/communities?search=open%20source
GET http://localhost:3000/api/admin/communities?isActive=true
```

#### Expected Response

```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "r-opensource",
      "name": "r/opensource",
      "logo": "https://styles.redditmedia.com/...",
      "url": "https://reddit.com/r/opensource",
      "description": "A subreddit for everything open source",
      "platform": "reddit",
      "displayOrder": 1,
      "isActive": true,
      "createdAt": "2024-03-25T10:00:00.000Z",
      "updatedAt": "2024-03-25T10:00:00.000Z"
    }
  ]
}
```

---

### 2.2 Create Community

**POST** `/api/admin/communities`

Creates a new community.

#### Headers

```
Content-Type: application/json
```

#### Request Body

```json
{
  "name": "r/opensource",
  "slug": "r-opensource",
  "logo": "https://styles.redditmedia.com/t5_2qhta/styles/communityIcon.png",
  "url": "https://reddit.com/r/opensource",
  "description": "A subreddit dedicated to open source software, projects, and culture",
  "platform": "reddit",
  "displayOrder": 1,
  "isActive": true
}
```

#### Minimal Request Body (Required Fields Only)

```json
{
  "name": "r/opensource",
  "slug": "r-opensource",
  "url": "https://reddit.com/r/opensource"
}
```

#### Platform Options

- `reddit` - Reddit subreddits
- `discord` - Discord servers
- `slack` - Slack workspaces
- `forum` - Traditional forums
- `telegram` - Telegram groups
- `matrix` - Matrix rooms
- `other` - Other platforms

#### Expected Response

```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "r-opensource",
    "name": "r/opensource",
    ...
  },
  "message": "Community created successfully"
}
```

---

### 2.3 Get Community by ID

**GET** `/api/admin/communities/{id}`

#### Example Request

```
GET http://localhost:3000/api/admin/communities/clxx123456789
```

---

### 2.4 Update Community

**PUT** `/api/admin/communities/{id}`

#### Headers

```
Content-Type: application/json
```

#### Example Request

```
PUT http://localhost:3000/api/admin/communities/clxx123456789
```

```json
{
  "description": "Updated description for the community",
  "platform": "discord"
}
```

---

### 2.5 Delete Community

**DELETE** `/api/admin/communities/{id}`

#### Example Request

```
DELETE http://localhost:3000/api/admin/communities/clxx123456789
```

---

## Public API (No Authentication Required)

### 2.6 List Communities (Public)

**GET** `/api/communities`

Lists all active communities.

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| search | string | Search in name, description |
| platform | string | Filter by platform |

#### Example Requests

```
GET http://localhost:3000/api/communities
GET http://localhost:3000/api/communities?platform=discord
GET http://localhost:3000/api/communities?search=linux
```

#### Expected Response

```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "r-opensource",
      "name": "r/opensource",
      "logo": "https://...",
      "url": "https://reddit.com/r/opensource",
      "description": "A subreddit for everything open source",
      "platform": "reddit"
    }
  ]
}
```

---

# Section 3: Blogs & News

## Admin APIs (Require Authentication)

### 3.1 List All Blogs (Admin)

**GET** `/api/admin/blogs`

Lists all blogs with optional filters.

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| search | string | Search in name, description |
| type | string | Filter by type: `blog`, `news`, `newsletter`, `podcast`, `magazine`, `other` |
| isActive | boolean | Filter by active status |

#### Example Requests

```
GET http://localhost:3000/api/admin/blogs
GET http://localhost:3000/api/admin/blogs?type=newsletter
GET http://localhost:3000/api/admin/blogs?search=changelog
GET http://localhost:3000/api/admin/blogs?isActive=true
```

#### Expected Response

```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "hacker-news",
      "name": "Hacker News",
      "logo": "https://news.ycombinator.com/favicon.ico",
      "url": "https://news.ycombinator.com/",
      "description": "Social news website focusing on computer science and entrepreneurship",
      "type": "news",
      "displayOrder": 1,
      "isActive": true,
      "createdAt": "2024-03-25T10:00:00.000Z",
      "updatedAt": "2024-03-25T10:00:00.000Z"
    }
  ]
}
```

---

### 3.2 Create Blog

**POST** `/api/admin/blogs`

Creates a new blog/news entry.

#### Headers

```
Content-Type: application/json
```

#### Request Body

```json
{
  "name": "Hacker News",
  "slug": "hacker-news",
  "logo": "https://news.ycombinator.com/favicon.ico",
  "url": "https://news.ycombinator.com/",
  "description": "Social news website focusing on computer science and entrepreneurship",
  "type": "news",
  "displayOrder": 1,
  "isActive": true
}
```

#### Minimal Request Body (Required Fields Only)

```json
{
  "name": "Hacker News",
  "slug": "hacker-news",
  "url": "https://news.ycombinator.com/"
}
```

#### Type Options

- `blog` - Personal or company blogs
- `news` - News websites
- `newsletter` - Email newsletters
- `podcast` - Podcasts
- `magazine` - Online magazines
- `other` - Other types

#### Expected Response

```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "hacker-news",
    "name": "Hacker News",
    ...
  },
  "message": "Blog created successfully"
}
```

---

### 3.3 Get Blog by ID

**GET** `/api/admin/blogs/{id}`

#### Example Request

```
GET http://localhost:3000/api/admin/blogs/clxx123456789
```

---

### 3.4 Update Blog

**PUT** `/api/admin/blogs/{id}`

#### Headers

```
Content-Type: application/json
```

#### Example Request

```
PUT http://localhost:3000/api/admin/blogs/clxx123456789
```

```json
{
  "description": "Updated description",
  "type": "newsletter"
}
```

---

### 3.5 Delete Blog

**DELETE** `/api/admin/blogs/{id}`

#### Example Request

```
DELETE http://localhost:3000/api/admin/blogs/clxx123456789
```

---

## Public API (No Authentication Required)

### 3.6 List Blogs (Public)

**GET** `/api/blogs`

Lists all active blogs.

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| search | string | Search in name, description |
| type | string | Filter by type |

#### Example Requests

```
GET http://localhost:3000/api/blogs
GET http://localhost:3000/api/blogs?type=podcast
GET http://localhost:3000/api/blogs?search=open%20source
```

#### Expected Response

```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "hacker-news",
      "name": "Hacker News",
      "logo": "https://...",
      "url": "https://news.ycombinator.com/",
      "description": "Social news website...",
      "type": "news"
    }
  ]
}
```

---

# Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "error": "Name, slug, and portal URL are required"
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
  "error": "Company portal not found"
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "error": "Failed to fetch company portals"
}
```

---

# Sample Data for Testing

## Company Portals

### Google Open Source

```json
{
  "name": "Google",
  "slug": "google",
  "logo": "https://opensource.google/images/logo.png",
  "portalUrl": "https://opensource.google/",
  "notableProjects": "Kubernetes, TensorFlow, Angular, Go, Flutter, Chromium",
  "description": "Google's open source portal featuring thousands of projects across various domains",
  "displayOrder": 1
}
```

### Microsoft Open Source

```json
{
  "name": "Microsoft",
  "slug": "microsoft",
  "logo": "https://opensource.microsoft.com/images/logo.png",
  "portalUrl": "https://opensource.microsoft.com/",
  "notableProjects": "VS Code, TypeScript, .NET, PowerShell, Azure SDK",
  "description": "Microsoft's open source programs and projects",
  "displayOrder": 2
}
```

### Meta Open Source

```json
{
  "name": "Meta",
  "slug": "meta",
  "logo": "https://opensource.fb.com/img/logo.svg",
  "portalUrl": "https://opensource.fb.com/",
  "notableProjects": "React, React Native, PyTorch, Llama, Jest",
  "description": "Meta's open source projects and initiatives",
  "displayOrder": 3
}
```

### Netflix Open Source

```json
{
  "name": "Netflix",
  "slug": "netflix",
  "logo": "https://netflix.github.io/images/netflix-logo.png",
  "portalUrl": "https://netflix.github.io/",
  "notableProjects": "Zuul, Eureka, Hystrix, Conductor",
  "description": "Netflix's open source software center",
  "displayOrder": 4
}
```

---

## Communities

### r/opensource

```json
{
  "name": "r/opensource",
  "slug": "r-opensource",
  "url": "https://reddit.com/r/opensource",
  "description": "A subreddit dedicated to open source software, projects, and culture. Discussions about FOSS, licensing, and community.",
  "platform": "reddit",
  "displayOrder": 1
}
```

### r/linux

```json
{
  "name": "r/linux",
  "slug": "r-linux",
  "url": "https://reddit.com/r/linux",
  "description": "All things Linux and GNU/Linux - pair of operating system kernels and their associated software.",
  "platform": "reddit",
  "displayOrder": 2
}
```

### Dev.to Community

```json
{
  "name": "Dev.to",
  "slug": "devto",
  "url": "https://dev.to/",
  "description": "A constructive and inclusive social network for software developers. Share, learn, and grow together.",
  "platform": "forum",
  "displayOrder": 3
}
```

### Reactiflux Discord

```json
{
  "name": "Reactiflux",
  "slug": "reactiflux",
  "url": "https://discord.gg/reactiflux",
  "description": "The largest React.js community on Discord with over 200k members discussing React, React Native, and related technologies.",
  "platform": "discord",
  "displayOrder": 4
}
```

### CNCF Slack

```json
{
  "name": "CNCF Slack",
  "slug": "cncf-slack",
  "url": "https://slack.cncf.io/",
  "description": "Cloud Native Computing Foundation's Slack workspace for discussing Kubernetes, cloud native technologies, and CNCF projects.",
  "platform": "slack",
  "displayOrder": 5
}
```

---

## Blogs & News

### Hacker News

```json
{
  "name": "Hacker News",
  "slug": "hacker-news",
  "url": "https://news.ycombinator.com/",
  "description": "Social news website focusing on computer science and entrepreneurship. Run by Y Combinator.",
  "type": "news",
  "displayOrder": 1
}
```

### The Changelog

```json
{
  "name": "The Changelog",
  "slug": "the-changelog",
  "url": "https://changelog.com/",
  "description": "News and podcasts for developers. Covers open source, software development, and the people behind it.",
  "type": "podcast",
  "displayOrder": 2
}
```

### TLDR Newsletter

```json
{
  "name": "TLDR Newsletter",
  "slug": "tldr",
  "url": "https://tldr.tech/",
  "description": "Daily newsletter with links and summaries of the most interesting stories in tech, science, and coding.",
  "type": "newsletter",
  "displayOrder": 3
}
```

### CSS-Tricks

```json
{
  "name": "CSS-Tricks",
  "slug": "css-tricks",
  "url": "https://css-tricks.com/",
  "description": "Daily articles about CSS, HTML, JavaScript, and all things related to web design and development.",
  "type": "blog",
  "displayOrder": 4
}
```

### Smashing Magazine

```json
{
  "name": "Smashing Magazine",
  "slug": "smashing-magazine",
  "url": "https://www.smashingmagazine.com/",
  "description": "Online magazine for professional web designers and developers, with a focus on useful techniques.",
  "type": "magazine",
  "displayOrder": 5
}
```

### Syntax.fm

```json
{
  "name": "Syntax.fm",
  "slug": "syntax-fm",
  "url": "https://syntax.fm/",
  "description": "A Tasty Treats Podcast for Web Developers by Wes Bos and Scott Tolinski.",
  "type": "podcast",
  "displayOrder": 6
}
```

---

# Testing Workflow

## Step 1: Create Sample Data

1. Create 3-4 company portals
2. Create 4-5 communities (mix of platforms)
3. Create 5-6 blogs (mix of types)

## Step 2: Test List & Filters

1. List all items (admin)
2. List all items (public)
3. Test search functionality
4. Test platform/type filters

## Step 3: Test Update Operations

1. Update name/description
2. Update display order
3. Toggle active status

## Step 4: Test Public APIs

1. Verify only active items appear
2. Test search and filters
3. Verify response format

## Step 5: Cleanup

1. Delete test items

---

# API Summary

| Section | Admin Endpoints | Public Endpoint |
|---------|-----------------|-----------------|
| Company Portals | `/api/admin/company-portals`, `/api/admin/company-portals/[id]` | `/api/company-portals` |
| Communities | `/api/admin/communities`, `/api/admin/communities/[id]` | `/api/communities` |
| Blogs | `/api/admin/blogs`, `/api/admin/blogs/[id]` | `/api/blogs` |

**Total: 12 API endpoints (9 admin + 3 public)**
