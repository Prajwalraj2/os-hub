# Open Source Alternatives - Admin API Testing Guide

This document contains all the Postman tests for the Open Source Alternatives admin APIs.

## Prerequisites

1. **Start the dev server:** `npm run dev`
2. **Login as admin:** Make sure you're logged in with an admin account
3. **Get session cookie:** After logging in via browser, copy the session cookie for Postman

### Setting Up Postman

1. Create a new Collection called "OpenSourceHub - Alternatives"
2. Set the base URL variable: `{{baseUrl}}` = `http://localhost:3000`
3. Add the session cookie to your requests (from browser DevTools > Application > Cookies)

---

## 1. Main Categories API

### 1.1 Create Main Category

```
POST {{baseUrl}}/api/admin/alternatives/main-categories
Content-Type: application/json
```

**Request Body:**
```json
{
  "slug": "tech",
  "name": "Tech",
  "icon": "🖥️",
  "description": "Technology and software development tools",
  "displayOrder": 1
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Main category created successfully",
  "data": {
    "id": "clxx...",
    "slug": "tech",
    "name": "Tech",
    "icon": "🖥️",
    "description": "Technology and software development tools",
    "displayOrder": 1,
    "createdAt": "2026-03-24T...",
    "updatedAt": "2026-03-24T..."
  }
}
```

---

### 1.2 Create More Main Categories (for testing)

**Design Category:**
```
POST {{baseUrl}}/api/admin/alternatives/main-categories
```
```json
{
  "slug": "design",
  "name": "Design",
  "icon": "🎨",
  "description": "Design and creative tools",
  "displayOrder": 2
}
```

**Productivity Category:**
```
POST {{baseUrl}}/api/admin/alternatives/main-categories
```
```json
{
  "slug": "productivity",
  "name": "Productivity",
  "icon": "📊",
  "description": "Productivity and collaboration tools",
  "displayOrder": 3
}
```

---

### 1.3 List All Main Categories

```
GET {{baseUrl}}/api/admin/alternatives/main-categories
```

**Optional Query Parameters:**
- `search` - Search by name or slug

**Example with search:**
```
GET {{baseUrl}}/api/admin/alternatives/main-categories?search=tech
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "tech",
      "name": "Tech",
      "icon": "🖥️",
      "description": "Technology and software development tools",
      "displayOrder": 1,
      "domainCount": 0,
      "createdAt": "2026-03-24T...",
      "updatedAt": "2026-03-24T..."
    }
  ],
  "total": 1
}
```

---

### 1.4 Get Single Main Category

```
GET {{baseUrl}}/api/admin/alternatives/main-categories/{{mainCategoryId}}
```

Replace `{{mainCategoryId}}` with the actual ID from step 1.1.

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "tech",
    "name": "Tech",
    "icon": "🖥️",
    "description": "Technology and software development tools",
    "displayOrder": 1,
    "domainCount": 0,
    "domains": [],
    "createdAt": "2026-03-24T...",
    "updatedAt": "2026-03-24T..."
  }
}
```

---

### 1.5 Update Main Category

```
PATCH {{baseUrl}}/api/admin/alternatives/main-categories/{{mainCategoryId}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "description": "Technology, software development, and DevOps tools",
  "icon": "💻"
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Main category updated successfully",
  "data": {
    "id": "clxx...",
    "slug": "tech",
    "name": "Tech",
    "icon": "💻",
    "description": "Technology, software development, and DevOps tools",
    "displayOrder": 1,
    "createdAt": "2026-03-24T...",
    "updatedAt": "2026-03-24T..."
  }
}
```

---

### 1.6 Delete Main Category

```
DELETE {{baseUrl}}/api/admin/alternatives/main-categories/{{mainCategoryId}}
```

**Note:** Will fail if category has domains. Delete domains first.

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Main category deleted successfully",
  "data": {
    "id": "clxx...",
    "name": "Tech",
    "slug": "tech"
  }
}
```

---

## 2. Domains API

### 2.1 Create Domain

```
POST {{baseUrl}}/api/admin/alternatives/domains
Content-Type: application/json
```

**Request Body:**
```json
{
  "slug": "web-development",
  "name": "Web Development",
  "mainCategoryId": "{{mainCategoryId}}",
  "icon": "🌐",
  "description": "Tools for web developers",
  "displayOrder": 1
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Domain created successfully",
  "data": {
    "id": "clxx...",
    "slug": "web-development",
    "name": "Web Development",
    "icon": "🌐",
    "description": "Tools for web developers",
    "displayOrder": 1,
    "mainCategoryId": "clxx...",
    "mainCategorySlug": "tech",
    "mainCategoryName": "Tech",
    "createdAt": "2026-03-24T...",
    "updatedAt": "2026-03-24T..."
  }
}
```

---

### 2.2 Create More Domains (for testing)

**DevOps Domain:**
```
POST {{baseUrl}}/api/admin/alternatives/domains
```
```json
{
  "slug": "devops",
  "name": "DevOps",
  "mainCategoryId": "{{mainCategoryId}}",
  "icon": "🔧",
  "description": "DevOps and infrastructure tools",
  "displayOrder": 2
}
```

**UI/UX Design Domain (under Design category):**
```
POST {{baseUrl}}/api/admin/alternatives/domains
```
```json
{
  "slug": "ui-ux-design",
  "name": "UI/UX Design",
  "mainCategoryId": "{{designCategoryId}}",
  "icon": "✨",
  "description": "UI/UX design tools",
  "displayOrder": 1
}
```

---

### 2.3 List All Domains

```
GET {{baseUrl}}/api/admin/alternatives/domains
```

**Optional Query Parameters:**
- `search` - Search by name or slug
- `mainCategoryId` - Filter by main category

**Example with filter:**
```
GET {{baseUrl}}/api/admin/alternatives/domains?mainCategoryId={{mainCategoryId}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "web-development",
      "name": "Web Development",
      "icon": "🌐",
      "description": "Tools for web developers",
      "displayOrder": 1,
      "mainCategoryId": "clxx...",
      "mainCategorySlug": "tech",
      "mainCategoryName": "Tech",
      "toolCategoryCount": 0,
      "alternativeCount": 0,
      "createdAt": "2026-03-24T...",
      "updatedAt": "2026-03-24T..."
    }
  ],
  "total": 1
}
```

---

### 2.4 Get Single Domain

```
GET {{baseUrl}}/api/admin/alternatives/domains/{{domainId}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "web-development",
    "name": "Web Development",
    "icon": "🌐",
    "description": "Tools for web developers",
    "displayOrder": 1,
    "mainCategoryId": "clxx...",
    "mainCategory": {
      "id": "clxx...",
      "slug": "tech",
      "name": "Tech"
    },
    "toolCategoryCount": 0,
    "alternativeCount": 0,
    "toolCategories": [],
    "createdAt": "2026-03-24T...",
    "updatedAt": "2026-03-24T..."
  }
}
```

---

### 2.5 Update Domain

```
PATCH {{baseUrl}}/api/admin/alternatives/domains/{{domainId}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "description": "Frontend, backend, and full-stack web development tools",
  "displayOrder": 1
}
```

---

### 2.6 Delete Domain

```
DELETE {{baseUrl}}/api/admin/alternatives/domains/{{domainId}}
```

**Note:** Will fail if domain has tool categories or alternatives.

---

## 3. Tool Categories API

### 3.1 Create Tool Category

```
POST {{baseUrl}}/api/admin/alternatives/tool-categories
Content-Type: application/json
```

**Request Body:**
```json
{
  "slug": "api-tools",
  "name": "API Tools",
  "domainId": "{{domainId}}",
  "icon": "🔌",
  "description": "API development and testing tools",
  "displayOrder": 1
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Tool category created successfully",
  "data": {
    "id": "clxx...",
    "slug": "api-tools",
    "name": "API Tools",
    "icon": "🔌",
    "description": "API development and testing tools",
    "displayOrder": 1,
    "domainId": "clxx...",
    "domainSlug": "web-development",
    "domainName": "Web Development",
    "mainCategorySlug": "tech",
    "mainCategoryName": "Tech",
    "createdAt": "2026-03-24T...",
    "updatedAt": "2026-03-24T..."
  }
}
```

---

### 3.2 Create More Tool Categories (for testing)

**IDEs & Editors:**
```
POST {{baseUrl}}/api/admin/alternatives/tool-categories
```
```json
{
  "slug": "ides-editors",
  "name": "IDEs & Editors",
  "domainId": "{{domainId}}",
  "icon": "📝",
  "description": "Code editors and integrated development environments",
  "displayOrder": 2
}
```

**Databases:**
```
POST {{baseUrl}}/api/admin/alternatives/tool-categories
```
```json
{
  "slug": "databases",
  "name": "Databases",
  "domainId": "{{domainId}}",
  "icon": "🗄️",
  "description": "Database management systems",
  "displayOrder": 3
}
```

---

### 3.3 List All Tool Categories

```
GET {{baseUrl}}/api/admin/alternatives/tool-categories
```

**Optional Query Parameters:**
- `search` - Search by name or slug
- `domainId` - Filter by domain

**Example with filter:**
```
GET {{baseUrl}}/api/admin/alternatives/tool-categories?domainId={{domainId}}
```

---

### 3.4 Get Single Tool Category

```
GET {{baseUrl}}/api/admin/alternatives/tool-categories/{{toolCategoryId}}
```

---

### 3.5 Update Tool Category

```
PATCH {{baseUrl}}/api/admin/alternatives/tool-categories/{{toolCategoryId}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "description": "REST and GraphQL API development tools",
  "icon": "🚀"
}
```

---

### 3.6 Delete Tool Category

```
DELETE {{baseUrl}}/api/admin/alternatives/tool-categories/{{toolCategoryId}}
```

**Note:** Will fail if tool category has alternatives.

---

## 4. Proprietary Tools API

### 4.1 Create Proprietary Tool

```
POST {{baseUrl}}/api/admin/alternatives/proprietary-tools
Content-Type: application/json
```

**Request Body:**
```json
{
  "slug": "postman",
  "name": "Postman",
  "company": "Postman Inc",
  "logo": "https://www.postman.com/assets/logos/postman-logo-icon.svg",
  "website": "https://www.postman.com",
  "description": "API platform for building and using APIs"
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Proprietary tool created successfully",
  "data": {
    "id": "clxx...",
    "slug": "postman",
    "name": "Postman",
    "company": "Postman Inc",
    "logo": "https://www.postman.com/assets/logos/postman-logo-icon.svg",
    "website": "https://www.postman.com",
    "description": "API platform for building and using APIs",
    "createdAt": "2026-03-24T...",
    "updatedAt": "2026-03-24T..."
  }
}
```

---

### 4.2 Create More Proprietary Tools (for testing)

**Figma:**
```
POST {{baseUrl}}/api/admin/alternatives/proprietary-tools
```
```json
{
  "slug": "figma",
  "name": "Figma",
  "company": "Figma Inc (Adobe)",
  "logo": "https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg",
  "website": "https://www.figma.com",
  "description": "Collaborative interface design tool"
}
```

**Slack:**
```
POST {{baseUrl}}/api/admin/alternatives/proprietary-tools
```
```json
{
  "slug": "slack",
  "name": "Slack",
  "company": "Salesforce",
  "logo": "https://a.slack-edge.com/80588/marketing/img/icons/icon_slack_hash_colored.png",
  "website": "https://slack.com",
  "description": "Business communication platform"
}
```

**VS Code (for comparison):**
```
POST {{baseUrl}}/api/admin/alternatives/proprietary-tools
```
```json
{
  "slug": "vscode",
  "name": "Visual Studio Code",
  "company": "Microsoft",
  "website": "https://code.visualstudio.com",
  "description": "Source-code editor (Note: VS Code itself is open source, but has proprietary telemetry)"
}
```

**Insomnia:**
```
POST {{baseUrl}}/api/admin/alternatives/proprietary-tools
```
```json
{
  "slug": "insomnia",
  "name": "Insomnia",
  "company": "Kong Inc",
  "website": "https://insomnia.rest",
  "description": "API client for REST and GraphQL"
}
```

---

### 4.3 List All Proprietary Tools

```
GET {{baseUrl}}/api/admin/alternatives/proprietary-tools
```

**Optional Query Parameters:**
- `search` - Search by name, slug, or company

**Example:**
```
GET {{baseUrl}}/api/admin/alternatives/proprietary-tools?search=api
```

---

### 4.4 Get Single Proprietary Tool

```
GET {{baseUrl}}/api/admin/alternatives/proprietary-tools/{{proprietaryToolId}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "postman",
    "name": "Postman",
    "company": "Postman Inc",
    "logo": "...",
    "website": "https://www.postman.com",
    "description": "API platform for building and using APIs",
    "alternativeCount": 0,
    "alternatives": [],
    "createdAt": "2026-03-24T...",
    "updatedAt": "2026-03-24T..."
  }
}
```

---

### 4.5 Update Proprietary Tool

```
PATCH {{baseUrl}}/api/admin/alternatives/proprietary-tools/{{proprietaryToolId}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "description": "The Postman API Platform - build, test, and document APIs"
}
```

---

### 4.6 Delete Proprietary Tool

```
DELETE {{baseUrl}}/api/admin/alternatives/proprietary-tools/{{proprietaryToolId}}
```

**Note:** This will also delete all links to alternatives.

---

## 5. Alternatives API

### 5.1 Create Alternative (Basic)

```
POST {{baseUrl}}/api/admin/alternatives/items
Content-Type: application/json
```

**Request Body (minimal):**
```json
{
  "slug": "hoppscotch",
  "name": "Hoppscotch",
  "domainId": "{{domainId}}"
}
```

---

### 5.2 Create Alternative (Full)

```
POST {{baseUrl}}/api/admin/alternatives/items
Content-Type: application/json
```

**Request Body (complete):**
```json
{
  "slug": "hoppscotch",
  "name": "Hoppscotch",
  "domainId": "{{domainId}}",
  "toolCategoryId": "{{toolCategoryId}}",
  "tagline": "Open source API development ecosystem",
  "description": "Hoppscotch is a lightweight, web-based API development suite. It was built from the ground up with ease of use and accessibility in mind.",
  "logo": "https://hoppscotch.io/icon.png",
  "screenshots": [
    "https://hoppscotch.io/screenshot1.png",
    "https://hoppscotch.io/screenshot2.png"
  ],
  "website": "https://hoppscotch.io",
  "githubUrl": "https://github.com/hoppscotch/hoppscotch",
  "docsUrl": "https://docs.hoppscotch.io",
  "demoUrl": "https://hoppscotch.io",
  "license": "MIT",
  "languages": ["TypeScript", "Vue"],
  "platforms": ["Web", "Desktop", "Self-hosted"],
  "deploymentOptions": ["Docker", "Cloud"],
  "pricingModel": "free",
  "setupDifficulty": "easy",
  "maturityLevel": "stable",
  "stars": 65000,
  "forks": 4500,
  "isFeatured": true,
  "isVerified": true,
  "displayOrder": 1,
  "replacesIds": ["{{postmanId}}", "{{insomniaId}}"]
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Alternative created successfully",
  "data": {
    "id": "clxx...",
    "slug": "hoppscotch",
    "name": "Hoppscotch",
    "tagline": "Open source API development ecosystem",
    "description": "...",
    "logo": "https://hoppscotch.io/icon.png",
    "screenshots": ["..."],
    "website": "https://hoppscotch.io",
    "githubUrl": "https://github.com/hoppscotch/hoppscotch",
    "docsUrl": "https://docs.hoppscotch.io",
    "demoUrl": "https://hoppscotch.io",
    "projectId": null,
    "domainId": "clxx...",
    "toolCategoryId": "clxx...",
    "license": "MIT",
    "languages": ["TypeScript", "Vue"],
    "platforms": ["Web", "Desktop", "Self-hosted"],
    "deploymentOptions": ["Docker", "Cloud"],
    "pricingModel": "free",
    "setupDifficulty": "easy",
    "maturityLevel": "stable",
    "stars": 65000,
    "forks": 4500,
    "lastUpdated": null,
    "isFeatured": true,
    "isVerified": true,
    "displayOrder": 1,
    "createdAt": "2026-03-24T...",
    "updatedAt": "2026-03-24T...",
    "domain": {
      "id": "clxx...",
      "slug": "web-development",
      "name": "Web Development",
      "mainCategory": {
        "id": "clxx...",
        "slug": "tech",
        "name": "Tech"
      }
    },
    "toolCategory": {
      "id": "clxx...",
      "slug": "api-tools",
      "name": "API Tools"
    },
    "replaces": [
      {
        "id": "clxx...",
        "slug": "postman",
        "name": "Postman",
        "logo": "..."
      }
    ]
  }
}
```

---

### 5.3 Create More Alternatives (for testing)

**Bruno (API Client):**
```
POST {{baseUrl}}/api/admin/alternatives/items
```
```json
{
  "slug": "bruno",
  "name": "Bruno",
  "domainId": "{{domainId}}",
  "toolCategoryId": "{{apiToolsCategoryId}}",
  "tagline": "Fast and Git-friendly open source API client",
  "description": "Bruno is a fast and git-friendly open source API client, aimed at revolutionizing the status quo represented by Postman and similar tools.",
  "website": "https://www.usebruno.com",
  "githubUrl": "https://github.com/usebruno/bruno",
  "license": "MIT",
  "languages": ["JavaScript"],
  "platforms": ["Desktop"],
  "pricingModel": "free",
  "setupDifficulty": "easy",
  "maturityLevel": "stable",
  "stars": 25000,
  "isFeatured": false,
  "isVerified": true,
  "replacesIds": ["{{postmanId}}", "{{insomniaId}}"]
}
```

**Penpot (Design):**
```
POST {{baseUrl}}/api/admin/alternatives/items
```
```json
{
  "slug": "penpot",
  "name": "Penpot",
  "domainId": "{{uiuxDomainId}}",
  "tagline": "The open-source design and prototyping platform",
  "description": "Penpot is the first open-source design and prototyping platform for cross-domain teams.",
  "website": "https://penpot.app",
  "githubUrl": "https://github.com/penpot/penpot",
  "license": "MPL-2.0",
  "languages": ["Clojure", "ClojureScript"],
  "platforms": ["Web", "Self-hosted"],
  "deploymentOptions": ["Docker"],
  "pricingModel": "free",
  "setupDifficulty": "medium",
  "maturityLevel": "stable",
  "stars": 32000,
  "isFeatured": true,
  "isVerified": true,
  "replacesIds": ["{{figmaId}}"]
}
```

**VSCodium (IDE):**
```
POST {{baseUrl}}/api/admin/alternatives/items
```
```json
{
  "slug": "vscodium",
  "name": "VSCodium",
  "domainId": "{{domainId}}",
  "toolCategoryId": "{{idesCategoryId}}",
  "tagline": "Free/Libre Open Source Software Binaries of VS Code",
  "description": "VSCodium is a community-driven, freely-licensed binary distribution of Microsoft's editor VS Code without telemetry/tracking.",
  "website": "https://vscodium.com",
  "githubUrl": "https://github.com/VSCodium/vscodium",
  "license": "MIT",
  "languages": ["TypeScript"],
  "platforms": ["Desktop"],
  "pricingModel": "free",
  "setupDifficulty": "easy",
  "maturityLevel": "stable",
  "stars": 25000,
  "isFeatured": false,
  "isVerified": true,
  "replacesIds": ["{{vscodeId}}"]
}
```

---

### 5.4 List All Alternatives

```
GET {{baseUrl}}/api/admin/alternatives/items
```

**Optional Query Parameters:**
- `search` - Search by name, slug, or tagline
- `domainId` - Filter by domain
- `toolCategoryId` - Filter by tool category
- `isFeatured` - Filter by featured status (`true` or `false`)
- `isVerified` - Filter by verified status (`true` or `false`)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 50)

**Examples:**
```
GET {{baseUrl}}/api/admin/alternatives/items?domainId={{domainId}}
GET {{baseUrl}}/api/admin/alternatives/items?isFeatured=true
GET {{baseUrl}}/api/admin/alternatives/items?search=api&page=1&limit=10
```

---

### 5.5 Get Single Alternative

```
GET {{baseUrl}}/api/admin/alternatives/items/{{alternativeId}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "hoppscotch",
    "name": "Hoppscotch",
    "tagline": "Open source API development ecosystem",
    "description": "...",
    "logo": "...",
    "screenshots": [],
    "website": "https://hoppscotch.io",
    "githubUrl": "https://github.com/hoppscotch/hoppscotch",
    "docsUrl": "https://docs.hoppscotch.io",
    "demoUrl": "https://hoppscotch.io",
    "projectId": null,
    "domainId": "clxx...",
    "toolCategoryId": "clxx...",
    "license": "MIT",
    "languages": ["TypeScript", "Vue"],
    "platforms": ["Web", "Desktop", "Self-hosted"],
    "deploymentOptions": ["Docker", "Cloud"],
    "pricingModel": "free",
    "setupDifficulty": "easy",
    "maturityLevel": "stable",
    "stars": 65000,
    "forks": 4500,
    "lastUpdated": null,
    "isFeatured": true,
    "isVerified": true,
    "displayOrder": 1,
    "createdAt": "2026-03-24T...",
    "updatedAt": "2026-03-24T...",
    "domain": {
      "id": "clxx...",
      "slug": "web-development",
      "name": "Web Development",
      "mainCategory": {
        "id": "clxx...",
        "slug": "tech",
        "name": "Tech"
      }
    },
    "toolCategory": {
      "id": "clxx...",
      "slug": "api-tools",
      "name": "API Tools"
    },
    "replaces": [
      {
        "id": "clxx...",
        "slug": "postman",
        "name": "Postman",
        "company": "Postman Inc",
        "logo": "...",
        "website": "https://www.postman.com",
        "matchScore": null,
        "notes": null
      }
    ],
    "project": null
  }
}
```

---

### 5.6 Update Alternative

```
PATCH {{baseUrl}}/api/admin/alternatives/items/{{alternativeId}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "stars": 66000,
  "forks": 4600,
  "description": "Updated description here",
  "isFeatured": true
}
```

---

### 5.7 Update Alternative with New Replaces

```
PATCH {{baseUrl}}/api/admin/alternatives/items/{{alternativeId}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "replacesIds": ["{{postmanId}}", "{{insomniaId}}", "{{newToolId}}"]
}
```

**Note:** This replaces ALL existing links with the new list.

---

### 5.8 Delete Alternative

```
DELETE {{baseUrl}}/api/admin/alternatives/items/{{alternativeId}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Alternative deleted successfully",
  "data": {
    "id": "clxx...",
    "name": "Hoppscotch",
    "slug": "hoppscotch",
    "replacesLinksDeleted": 2
  }
}
```

---

## 6. Alternative Replaces (Link Management) API

### 6.1 List Linked Proprietary Tools

```
GET {{baseUrl}}/api/admin/alternatives/items/{{alternativeId}}/replaces
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "alternative": {
      "id": "clxx...",
      "name": "Hoppscotch",
      "slug": "hoppscotch"
    },
    "replaces": [
      {
        "linkId": "clxx...",
        "matchScore": null,
        "notes": null,
        "createdAt": "2026-03-24T...",
        "proprietary": {
          "id": "clxx...",
          "slug": "postman",
          "name": "Postman",
          "company": "Postman Inc",
          "logo": "...",
          "website": "https://www.postman.com"
        }
      }
    ],
    "total": 1
  }
}
```

---

### 6.2 Link a Proprietary Tool

```
POST {{baseUrl}}/api/admin/alternatives/items/{{alternativeId}}/replaces
Content-Type: application/json
```

**Request Body:**
```json
{
  "proprietaryId": "{{proprietaryToolId}}",
  "matchScore": 85,
  "notes": "Missing some advanced features like mock servers"
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Hoppscotch now replaces Postman",
  "data": {
    "linkId": "clxx...",
    "matchScore": 85,
    "notes": "Missing some advanced features like mock servers",
    "createdAt": "2026-03-24T...",
    "alternative": {
      "id": "clxx...",
      "slug": "hoppscotch",
      "name": "Hoppscotch"
    },
    "proprietary": {
      "id": "clxx...",
      "slug": "postman",
      "name": "Postman",
      "logo": "..."
    }
  }
}
```

---

### 6.3 Update Link (matchScore, notes)

```
PATCH {{baseUrl}}/api/admin/alternatives/items/{{alternativeId}}/replaces/{{linkId}}
Content-Type: application/json
```

**Request Body:**
```json
{
  "matchScore": 90,
  "notes": "Very close feature parity, missing only enterprise features"
}
```

---

### 6.4 Unlink by Proprietary ID

```
DELETE {{baseUrl}}/api/admin/alternatives/items/{{alternativeId}}/replaces?proprietaryId={{proprietaryToolId}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Unlinked Hoppscotch from Postman",
  "data": {
    "alternativeId": "clxx...",
    "proprietaryId": "clxx..."
  }
}
```

---

### 6.5 Unlink by Link ID

```
DELETE {{baseUrl}}/api/admin/alternatives/items/{{alternativeId}}/replaces/{{linkId}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Unlinked Hoppscotch from Postman",
  "data": {
    "linkId": "clxx...",
    "alternativeId": "clxx...",
    "proprietaryId": "clxx..."
  }
}
```

---

## Quick Test Flow (Copy-Paste Ready)

Here's a quick sequence to test the full flow:

### Step 1: Create Main Category
```
POST /api/admin/alternatives/main-categories
{"slug": "tech", "name": "Tech", "icon": "🖥️", "displayOrder": 1}
```
Save the `id` as `MAIN_CAT_ID`

### Step 2: Create Domain
```
POST /api/admin/alternatives/domains
{"slug": "web-development", "name": "Web Development", "mainCategoryId": "MAIN_CAT_ID", "icon": "🌐", "displayOrder": 1}
```
Save the `id` as `DOMAIN_ID`

### Step 3: Create Tool Category
```
POST /api/admin/alternatives/tool-categories
{"slug": "api-tools", "name": "API Tools", "domainId": "DOMAIN_ID", "icon": "🔌", "displayOrder": 1}
```
Save the `id` as `TOOL_CAT_ID`

### Step 4: Create Proprietary Tool
```
POST /api/admin/alternatives/proprietary-tools
{"slug": "postman", "name": "Postman", "company": "Postman Inc", "website": "https://postman.com"}
```
Save the `id` as `POSTMAN_ID`

### Step 5: Create Alternative with Link
```
POST /api/admin/alternatives/items
{
  "slug": "hoppscotch",
  "name": "Hoppscotch",
  "domainId": "DOMAIN_ID",
  "toolCategoryId": "TOOL_CAT_ID",
  "tagline": "Open source API development ecosystem",
  "website": "https://hoppscotch.io",
  "githubUrl": "https://github.com/hoppscotch/hoppscotch",
  "license": "MIT",
  "pricingModel": "free",
  "isFeatured": true,
  "replacesIds": ["POSTMAN_ID"]
}
```

### Step 6: Verify
```
GET /api/admin/alternatives/items
GET /api/admin/alternatives/main-categories/MAIN_CAT_ID
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": "name and slug are required"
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
  "error": "Alternative not found"
}
```

### 409 Conflict
```json
{
  "success": false,
  "error": "An alternative with this slug already exists"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Failed to create alternative",
  "details": "..."
}
```

---
---

# PUBLIC API ENDPOINTS

These endpoints are publicly accessible (no authentication required).
They are used by the frontend to display alternatives to users.

---

## 7. Browse Alternatives

### 7.1 List All Alternatives

```
GET {{baseUrl}}/api/alternatives
```

**Query Parameters (all optional):**
| Parameter | Type | Description |
|-----------|------|-------------|
| `search` | string | Search in name, tagline, description |
| `mainCategory` | string | Filter by main category slug |
| `domain` | string | Filter by domain slug |
| `toolCategory` | string | Filter by tool category slug |
| `replaces` | string | Filter by proprietary tool slug |
| `license` | string | Filter by license (e.g., "MIT") |
| `pricingModel` | string | Filter by pricing model (free, freemium, open-core) |
| `platform` | string | Filter by platform (Web, Desktop, Mobile, etc.) |
| `featured` | boolean | Filter featured only (`true`) |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20, max: 50) |
| `sortBy` | string | Sort field: name, stars, createdAt, displayOrder |
| `sortOrder` | string | Sort order: asc, desc |

**Examples:**
```
GET {{baseUrl}}/api/alternatives
GET {{baseUrl}}/api/alternatives?mainCategory=tech
GET {{baseUrl}}/api/alternatives?domain=web-development
GET {{baseUrl}}/api/alternatives?toolCategory=api-tools
GET {{baseUrl}}/api/alternatives?replaces=postman
GET {{baseUrl}}/api/alternatives?featured=true&sortBy=stars&sortOrder=desc
GET {{baseUrl}}/api/alternatives?search=api&license=MIT&page=1&limit=10
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "hoppscotch",
      "name": "Hoppscotch",
      "tagline": "Open source API development ecosystem",
      "logo": "https://...",
      "website": "https://hoppscotch.io",
      "githubUrl": "https://github.com/hoppscotch/hoppscotch",
      "license": "MIT",
      "pricingModel": "free",
      "platforms": ["Web", "Desktop"],
      "stars": 65000,
      "isFeatured": true,
      "isVerified": true,
      "domain": {
        "slug": "web-development",
        "name": "Web Development"
      },
      "mainCategory": {
        "slug": "tech",
        "name": "Tech"
      },
      "toolCategory": {
        "slug": "api-tools",
        "name": "API Tools"
      },
      "replaces": [
        {
          "slug": "postman",
          "name": "Postman",
          "logo": "https://..."
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3,
    "hasMore": true
  },
  "filters": {
    "search": null,
    "mainCategory": null,
    "domain": null,
    "toolCategory": null,
    "replaces": null,
    "license": null,
    "pricingModel": null,
    "platform": null,
    "featured": false
  }
}
```

---

### 7.2 Get Single Alternative

```
GET {{baseUrl}}/api/alternatives/{{slug}}
```

**Example:**
```
GET {{baseUrl}}/api/alternatives/hoppscotch
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "hoppscotch",
    "name": "Hoppscotch",
    "tagline": "Open source API development ecosystem",
    "description": "Full description here...",
    "logo": "https://...",
    "screenshots": ["https://..."],
    "website": "https://hoppscotch.io",
    "githubUrl": "https://github.com/hoppscotch/hoppscotch",
    "docsUrl": "https://docs.hoppscotch.io",
    "demoUrl": "https://hoppscotch.io",
    "license": "MIT",
    "languages": ["TypeScript", "Vue"],
    "platforms": ["Web", "Desktop", "Self-hosted"],
    "deploymentOptions": ["Docker", "Cloud"],
    "pricingModel": "free",
    "setupDifficulty": "easy",
    "maturityLevel": "stable",
    "stars": 65000,
    "forks": 4500,
    "lastUpdated": null,
    "isFeatured": true,
    "isVerified": true,
    "createdAt": "2026-03-24T...",
    "updatedAt": "2026-03-24T...",
    "mainCategory": {
      "slug": "tech",
      "name": "Tech",
      "icon": "🖥️"
    },
    "domain": {
      "slug": "web-development",
      "name": "Web Development",
      "icon": "🌐"
    },
    "toolCategory": {
      "slug": "api-tools",
      "name": "API Tools",
      "icon": "🔌"
    },
    "replaces": [
      {
        "slug": "postman",
        "name": "Postman",
        "company": "Postman Inc",
        "logo": "https://...",
        "website": "https://postman.com",
        "matchScore": 90,
        "notes": "Missing mock servers"
      }
    ],
    "project": null,
    "relatedAlternatives": [
      {
        "id": "clxx...",
        "slug": "bruno",
        "name": "Bruno",
        "tagline": "Fast and Git-friendly API client",
        "logo": "https://...",
        "stars": 25000,
        "isFeatured": false,
        "isVerified": true
      }
    ]
  }
}
```

---

## 8. Categories API

### 8.1 Get All Categories

```
GET {{baseUrl}}/api/alternatives/categories
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "tech",
      "name": "Tech",
      "icon": "🖥️",
      "description": "Technology and software tools",
      "domainCount": 5,
      "alternativeCount": 120,
      "domains": [
        {
          "id": "clxx...",
          "slug": "web-development",
          "name": "Web Development",
          "icon": "🌐",
          "description": "Tools for web developers",
          "alternativeCount": 45,
          "toolCategoryCount": 8
        }
      ]
    }
  ],
  "total": 5
}
```

---

### 8.2 Get Single Category

```
GET {{baseUrl}}/api/alternatives/categories/{{slug}}
```

**Example:**
```
GET {{baseUrl}}/api/alternatives/categories/tech
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "tech",
    "name": "Tech",
    "icon": "🖥️",
    "description": "Technology and software tools",
    "domainCount": 5,
    "alternativeCount": 120,
    "domains": [
      {
        "id": "clxx...",
        "slug": "web-development",
        "name": "Web Development",
        "icon": "🌐",
        "description": "Tools for web developers",
        "alternativeCount": 45,
        "toolCategoryCount": 8,
        "toolCategories": [
          {
            "id": "clxx...",
            "slug": "api-tools",
            "name": "API Tools",
            "icon": "🔌",
            "alternativeCount": 5
          }
        ]
      }
    ],
    "featuredAlternatives": [
      {
        "id": "clxx...",
        "slug": "hoppscotch",
        "name": "Hoppscotch",
        "tagline": "Open source API development ecosystem",
        "logo": "https://...",
        "stars": 65000,
        "isVerified": true,
        "domain": {
          "slug": "web-development",
          "name": "Web Development"
        }
      }
    ]
  }
}
```

---

## 9. Domains API

### 9.1 Get Single Domain

```
GET {{baseUrl}}/api/alternatives/domains/{{slug}}
```

**Query Parameters (optional):**
| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20) |
| `toolCategory` | string | Filter by tool category slug |

**Examples:**
```
GET {{baseUrl}}/api/alternatives/domains/web-development
GET {{baseUrl}}/api/alternatives/domains/web-development?toolCategory=api-tools
GET {{baseUrl}}/api/alternatives/domains/web-development?page=1&limit=10
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "web-development",
    "name": "Web Development",
    "icon": "🌐",
    "description": "Tools for web developers",
    "mainCategory": {
      "id": "clxx...",
      "slug": "tech",
      "name": "Tech",
      "icon": "🖥️"
    },
    "alternativeCount": 45,
    "toolCategoryCount": 8,
    "toolCategories": [
      {
        "id": "clxx...",
        "slug": "api-tools",
        "name": "API Tools",
        "icon": "🔌",
        "description": "API development tools",
        "alternativeCount": 5
      }
    ],
    "alternatives": [
      {
        "id": "clxx...",
        "slug": "hoppscotch",
        "name": "Hoppscotch",
        "tagline": "Open source API development ecosystem",
        "logo": "https://...",
        "website": "https://hoppscotch.io",
        "githubUrl": "https://github.com/hoppscotch/hoppscotch",
        "license": "MIT",
        "pricingModel": "free",
        "stars": 65000,
        "isFeatured": true,
        "isVerified": true,
        "toolCategory": {
          "slug": "api-tools",
          "name": "API Tools"
        },
        "replaces": [
          {
            "slug": "postman",
            "name": "Postman",
            "logo": "https://..."
          }
        ]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "totalPages": 3,
      "hasMore": true
    }
  }
}
```

---

## 10. Tool Categories API

### 10.1 Get Single Tool Category

```
GET {{baseUrl}}/api/alternatives/tool-categories/{{slug}}
```

**Query Parameters (optional):**
| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20) |

**Example:**
```
GET {{baseUrl}}/api/alternatives/tool-categories/api-tools
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "api-tools",
    "name": "API Tools",
    "icon": "🔌",
    "description": "API development and testing tools",
    "domain": {
      "id": "clxx...",
      "slug": "web-development",
      "name": "Web Development",
      "icon": "🌐",
      "mainCategory": {
        "id": "clxx...",
        "slug": "tech",
        "name": "Tech",
        "icon": "🖥️"
      }
    },
    "mainCategory": {
      "id": "clxx...",
      "slug": "tech",
      "name": "Tech",
      "icon": "🖥️"
    },
    "alternativeCount": 5,
    "alternatives": [
      {
        "id": "clxx...",
        "slug": "hoppscotch",
        "name": "Hoppscotch",
        "tagline": "Open source API development ecosystem",
        "logo": "https://...",
        "website": "https://hoppscotch.io",
        "githubUrl": "https://github.com/hoppscotch/hoppscotch",
        "license": "MIT",
        "pricingModel": "free",
        "stars": 65000,
        "isFeatured": true,
        "isVerified": true,
        "replaces": [
          {
            "slug": "postman",
            "name": "Postman",
            "logo": "https://..."
          }
        ]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "totalPages": 1,
      "hasMore": false
    }
  }
}
```

---

## 11. Proprietary Tools API (Find Alternatives)

### 11.1 Get Alternatives for a Proprietary Tool

This is the "Find alternatives to Postman" page.

```
GET {{baseUrl}}/api/alternatives/proprietary/{{slug}}
```

**Query Parameters (optional):**
| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20) |

**Example:**
```
GET {{baseUrl}}/api/alternatives/proprietary/postman
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clxx...",
    "slug": "postman",
    "name": "Postman",
    "company": "Postman Inc",
    "logo": "https://...",
    "website": "https://postman.com",
    "description": "API platform for building and using APIs",
    "alternativeCount": 3,
    "alternatives": [
      {
        "id": "clxx...",
        "slug": "hoppscotch",
        "name": "Hoppscotch",
        "tagline": "Open source API development ecosystem",
        "description": "...",
        "logo": "https://...",
        "website": "https://hoppscotch.io",
        "githubUrl": "https://github.com/hoppscotch/hoppscotch",
        "license": "MIT",
        "pricingModel": "free",
        "platforms": ["Web", "Desktop"],
        "setupDifficulty": "easy",
        "maturityLevel": "stable",
        "stars": 65000,
        "isFeatured": true,
        "isVerified": true,
        "matchScore": 90,
        "notes": "Missing mock servers",
        "domain": {
          "slug": "web-development",
          "name": "Web Development"
        },
        "mainCategory": {
          "slug": "tech",
          "name": "Tech"
        },
        "toolCategory": {
          "slug": "api-tools",
          "name": "API Tools"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 3,
      "totalPages": 1,
      "hasMore": false
    }
  }
}
```

---

## 12. Stats API

### 12.1 Get Overall Statistics

```
GET {{baseUrl}}/api/alternatives/stats
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "counts": {
      "mainCategories": 5,
      "domains": 20,
      "toolCategories": 50,
      "proprietaryTools": 100,
      "alternatives": 250,
      "featuredAlternatives": 25,
      "verifiedAlternatives": 150
    },
    "topCategories": [
      {
        "slug": "tech",
        "name": "Tech",
        "icon": "🖥️",
        "domainCount": 8
      }
    ],
    "topProprietaryTools": [
      {
        "slug": "postman",
        "name": "Postman",
        "logo": "https://...",
        "alternativeCount": 5
      }
    ]
  }
}
```

---

## 13. Featured API

### 13.1 Get Featured Alternatives

```
GET {{baseUrl}}/api/alternatives/featured
```

**Query Parameters (optional):**
| Parameter | Type | Description |
|-----------|------|-------------|
| `limit` | number | Number of items (default: 10, max: 20) |
| `mainCategory` | string | Filter by main category slug |

**Examples:**
```
GET {{baseUrl}}/api/alternatives/featured
GET {{baseUrl}}/api/alternatives/featured?limit=5
GET {{baseUrl}}/api/alternatives/featured?mainCategory=tech
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "clxx...",
      "slug": "hoppscotch",
      "name": "Hoppscotch",
      "tagline": "Open source API development ecosystem",
      "logo": "https://...",
      "website": "https://hoppscotch.io",
      "githubUrl": "https://github.com/hoppscotch/hoppscotch",
      "license": "MIT",
      "pricingModel": "free",
      "stars": 65000,
      "isVerified": true,
      "domain": {
        "slug": "web-development",
        "name": "Web Development"
      },
      "mainCategory": {
        "slug": "tech",
        "name": "Tech",
        "icon": "🖥️"
      },
      "toolCategory": {
        "slug": "api-tools",
        "name": "API Tools"
      },
      "replaces": [
        {
          "slug": "postman",
          "name": "Postman",
          "logo": "https://..."
        }
      ]
    }
  ],
  "total": 10
}
```

---

## 14. Search API

### 14.1 Search Alternatives and Proprietary Tools

```
GET {{baseUrl}}/api/alternatives/search
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `q` | string | **Required.** Search query (min 2 characters) |
| `limit` | number | Number of results per type (default: 10, max: 20) |

**Examples:**
```
GET {{baseUrl}}/api/alternatives/search?q=api
GET {{baseUrl}}/api/alternatives/search?q=postman&limit=5
GET {{baseUrl}}/api/alternatives/search?q=design
```

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "alternatives": [
      {
        "type": "alternative",
        "id": "clxx...",
        "slug": "hoppscotch",
        "name": "Hoppscotch",
        "tagline": "Open source API development ecosystem",
        "logo": "https://...",
        "stars": 65000,
        "isFeatured": true,
        "isVerified": true,
        "domain": {
          "slug": "web-development",
          "name": "Web Development"
        },
        "mainCategory": {
          "slug": "tech",
          "name": "Tech"
        }
      }
    ],
    "proprietaryTools": [
      {
        "type": "proprietary",
        "id": "clxx...",
        "slug": "postman",
        "name": "Postman",
        "company": "Postman Inc",
        "logo": "https://...",
        "alternativeCount": 3
      }
    ]
  },
  "query": "api"
}
```

---

## Public API Summary

| Endpoint | Description |
|----------|-------------|
| `GET /api/alternatives` | Browse all alternatives with filters |
| `GET /api/alternatives/{slug}` | Get single alternative details |
| `GET /api/alternatives/categories` | Get all main categories |
| `GET /api/alternatives/categories/{slug}` | Get single category with domains |
| `GET /api/alternatives/domains/{slug}` | Get domain with alternatives |
| `GET /api/alternatives/tool-categories/{slug}` | Get tool category with alternatives |
| `GET /api/alternatives/proprietary/{slug}` | Find alternatives to a proprietary tool |
| `GET /api/alternatives/stats` | Get overall statistics |
| `GET /api/alternatives/featured` | Get featured alternatives |
| `GET /api/alternatives/search?q=...` | Search alternatives and proprietary tools |
