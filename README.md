<div align="center">

<img src="https://img.shields.io/badge/OTECH%20ENGINEERING-Practical%20Assignment-0F6B4C?style=for-the-badge&labelColor=1a1a1a&color=0F6B4C" alt="OTECH Engineering" />

<br/><br/>

# <img src="https://api.iconify.design/lucide/landmark.svg?color=%230F6B4C" width="26" style="vertical-align:-5px;" /> <span style="color:#0F6B4C;">Government eService</span>
## <span style="color:#B08D57;">Resident ID Portal</span>

<h3><span style="color:#0F6B4C;">Offline‑Capable</span> · <span style="color:#B08D57;">Installable</span> · <span style="color:#0F6B4C;">Full‑Stack</span> Progressive Web App</h3>

<em style="color:#555;">Register → Apply → Save Offline → Submit → Track — even with spotty internet.</em>

<br/><br/>

![Next.js](https://img.shields.io/badge/Next.js-16-0F6B4C?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-0F6B4C?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-0F6B4C?style=for-the-badge&logo=typescript&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Installable-0F6B4C?style=for-the-badge&logo=pwa&logoColor=white)

![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.1-B08D57?style=for-the-badge&logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-B08D57?style=for-the-badge&logo=openjdk&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-B08D57?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-B08D57?style=for-the-badge&logo=docker&logoColor=white)

<br/>

<img src="https://img.shields.io/badge/status-10--day%20assignment-1a1a1a?style=flat-square" />
<img src="https://img.shields.io/badge/service-New%20Resident%20ID%20Card-1a1a1a?style=flat-square" />
<img src="https://img.shields.io/badge/license-internal-1a1a1a?style=flat-square" />

</div>

<br/>

<table width="100%"><tr><td style="background:#F5F3EE;border-left:6px solid #0F6B4C;padding:16px 20px;">

<img src="https://api.iconify.design/lucide/target.svg?color=%230F6B4C" width="16" style="vertical-align:-3px;" /> **Mission** — A single digital portal where citizens browse government services, apply for a **New Resident ID Card**, keep working while offline, and track their application to completion — packaged as a real, installable **PWA**.

</td></tr></table>

<br/>

## <img src="https://api.iconify.design/lucide/list.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Table of Contents</span>

<table>
<tr>
<td valign="top" width="33%">

**Overview**
- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)

</td>
<td valign="top" width="33%">

**Build & Run**
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Application Workflow](#application-workflow)
- [Offline Behavior & PWA](#offline-behavior--pwa)
- [Document Storage](#document-storage)

</td>
<td valign="top" width="33%">

**Reference**
- [Database Schema](#database-schema)
- [Data Model](#data-model)
- [Auth & Authorization](#authentication--authorization)
- [API Reference](#api-reference)
- [Error Handling](#error-handling)
- [Postman Test Collection](#postman-test-collection)

</td>
</tr>
</table>

- [Frontend Pages](#frontend-pages) · [Validation & Testing](#validation--testing) · [Troubleshooting](#troubleshooting) · [Project Structure](#project-structure) · [Security Notes](#security-notes) · [Roadmap](#roadmap) · [Expected Result](#expected-result-checklist) · [Contributing](#contributing) · [License](#license)

<br/>

---

## <img src="https://api.iconify.design/lucide/target.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Project Overview</span>

A full-stack **government service portal** for citizens and administrators, built as a **Progressive Web App** that shines on mobile and keeps working when connectivity drops.

<table width="100%">
<tr>
<td width="50%" valign="top" style="background:#F5F3EE;padding:14px;border-radius:6px;">

### <img src="https://api.iconify.design/lucide/user.svg?color=%230F6B4C" width="18" style="vertical-align:-3px;" /> <span style="color:#0F6B4C;">Citizens can</span>
- Browse the government service catalog
- Submit a **Resident ID Card** application
- Attach references to supporting documents
- Save progress **offline** and resume later
- Submit once reconnected & track status

</td>
<td width="50%" valign="top" style="background:#F5F3EE;padding:14px;border-radius:6px;">

### <img src="https://api.iconify.design/lucide/shield-check.svg?color=%23B08D57" width="18" style="vertical-align:-3px;" /> <span style="color:#B08D57;">Administrators can</span>
- Manage the services catalog
- Manage users and applicants
- Review submitted applications
- Move applications through status stages

</td>
</tr>
</table>

> <img src="https://api.iconify.design/lucide/pin.svg?color=%23B08D57" width="14" style="vertical-align:-2px;" /> <span style="color:#B08D57;">**Scope note** — one service is fully implemented end-to-end for this assignment: the **New Resident ID Card**. The catalog is architected so more services drop in later without rework.</span>

---

## <img src="https://api.iconify.design/lucide/sparkles.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Key Features</span>

| | Feature | Highlights |
|:--:|---|---|
| <img src="https://api.iconify.design/lucide/lock.svg?color=%230F6B4C" width="16"/> | **User Authentication** | Register with name, email/phone, password · hashed passwords · JWT sessions · protected endpoints |
| <img src="https://api.iconify.design/lucide/folder-open.svg?color=%230F6B4C" width="16"/> | **Service Catalog** | Name, description, required documents, processing time · extensible for future services |
| <img src="https://api.iconify.design/lucide/file-edit.svg?color=%230F6B4C" width="16"/> | **Resident ID Application** | 3-step form: **Personal Info → Documents → Review & Submit**, with corrections before submit |
| <img src="https://api.iconify.design/lucide/save.svg?color=%230F6B4C" width="16"/> | **Offline Draft Saving** | IndexedDB autosave · survives refresh/close · restores instantly on reopen |
| <img src="https://api.iconify.design/lucide/smartphone.svg?color=%230F6B4C" width="16"/> | **Progressive Web App** | Manifest + Service Worker · installs with no app store · cached app shell |
| <img src="https://api.iconify.design/lucide/wifi-off.svg?color=%230F6B4C" width="16"/> | **Offline Application Access** | Cached service info, drafts & editing work offline; submission is clearly gated until back online |
| <img src="https://api.iconify.design/lucide/send.svg?color=%230F6B4C" width="16"/> | **Application Submission** | Unique reference number · persists to PostgreSQL · confirmation screen |
| <img src="https://api.iconify.design/lucide/bar-chart-3.svg?color=%230F6B4C" width="16"/> | **Application Tracking** | `Submitted → Under Review → Approved → Completed` |
| <img src="https://api.iconify.design/lucide/layout-grid.svg?color=%230F6B4C" width="16"/> | **Responsive, Mobile-First** | Simple nav, clear forms, comfortable on small screens |

---

## <img src="https://api.iconify.design/lucide/layers.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Technology Stack</span>

<table width="100%">
<tr><th style="background:#0F6B4C;color:#fff;padding:8px;">Layer</th><th style="background:#0F6B4C;color:#fff;padding:8px;">Technology</th></tr>
<tr><td><b>Frontend</b></td><td>Next.js 16 · React 19 · TypeScript · Tailwind CSS</td></tr>
<tr><td><b>Client state</b></td><td>Zustand <em>(persisted auth state)</em></td></tr>
<tr><td><b>Server state</b></td><td>TanStack React Query</td></tr>
<tr><td><b>Offline layer</b></td><td>IndexedDB · Service Worker · Web App Manifest</td></tr>
<tr><td><b>Backend</b></td><td>Spring Boot 3.1 · Java 17</td></tr>
<tr><td><b>Security</b></td><td>Spring Security · JWT Bearer tokens</td></tr>
<tr><td><b>Persistence</b></td><td>Spring Data JPA · PostgreSQL</td></tr>
<tr><td><b>Database</b></td><td>Neon PostgreSQL</td></tr>
<tr><td><b>API docs</b></td><td>Springdoc OpenAPI · Swagger UI</td></tr>
<tr><td><b>Packaging</b></td><td>Docker · Docker Compose</td></tr>
</table>

---

## <img src="https://api.iconify.design/lucide/network.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">System Architecture</span>

<table width="100%">
<tr>
<td align="center" width="33%" style="background:#F5F3EE;padding:16px;border-top:4px solid #0F6B4C;">
<img src="https://api.iconify.design/lucide/monitor-smartphone.svg?color=%230F6B4C" width="26"/>
<h3 style="color:#0F6B4C;">Next.js PWA</h3>
Registration & login · service catalog · application form · offline drafts · tracking · installable shell
</td>
<td align="center" width="33%" style="background:#F5F3EE;padding:16px;border-top:4px solid #B08D57;">
<img src="https://api.iconify.design/lucide/server-cog.svg?color=%230F6B4C" width="26"/>
<h3 style="color:#B08D57;">Spring Boot API</h3>
User registration · authentication · service data · application submission & status · REST endpoints
</td>
<td align="center" width="33%" style="background:#F5F3EE;padding:16px;border-top:4px solid #0F6B4C;">
<img src="https://api.iconify.design/lucide/database.svg?color=%230F6B4C" width="26"/>
<h3 style="color:#0F6B4C;">PostgreSQL</h3>
Stores <code>users</code> · <code>government_services</code> · <code>applications</code>
</td>
</tr>
</table>

### <span style="color:#B08D57;">Frontend Flow</span>

<svg viewBox="0 0 1000 520" xmlns="http://www.w3.org/2000/svg" font-family="Poppins, Inter, Arial, sans-serif">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FDFCFA"/>
      <stop offset="100%" stop-color="#F3EFE6"/>
    </linearGradient>
    <linearGradient id="greenGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#12805A"/>
      <stop offset="100%" stop-color="#0B4E38"/>
    </linearGradient>
    <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#CBA36E"/>
      <stop offset="100%" stop-color="#9C7845"/>
    </linearGradient>
    <linearGradient id="offlineGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0F6B4C" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#B08D57" stop-opacity="0.10"/>
    </linearGradient>
    <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#0F2A1E" flood-opacity="0.18"/>
    </filter>
    <marker id="arrow" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto" markerUnits="strokeWidth">
      <path d="M0,0 L0,6 L8,3 z" fill="#0F6B4C"/>
    </marker>
    <marker id="arrowGold" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto" markerUnits="strokeWidth">
      <path d="M0,0 L0,6 L8,3 z" fill="#B08D57"/>
    </marker>
  </defs>

  <rect x="0" y="0" width="1000" height="520" rx="18" fill="url(#bgGrad)"/>

  <text x="500" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#0F6B4C" letter-spacing="0.3">
    Next.js PWA — Frontend Flow
  </text>
  <text x="500" y="62" text-anchor="middle" font-size="12" fill="#8A8272">Registration to tracking, with an offline-first detour in the middle</text>

  <!-- ===== Stage 1 ===== -->
  <g filter="url(#softShadow)">
    <rect x="30" y="90" width="185" height="78" rx="16" fill="url(#greenGrad)"/>
  </g>
  <circle cx="52" cy="112" r="13" fill="#FFFFFF" opacity="0.92"/>
  <text x="52" y="117" text-anchor="middle" font-size="13" font-weight="800" fill="#0F6B4C">1</text>
  <text x="130" y="122" text-anchor="middle" font-size="14.5" font-weight="700" fill="#FFFFFF">Register / Login</text>
  <text x="130" y="142" text-anchor="middle" font-size="11" fill="#DCEFE6">JWT stored in Zustand</text>

  <path d="M215,129 L262,129" stroke="#0F6B4C" stroke-width="2.5" marker-end="url(#arrow)"/>

  <!-- ===== Stage 2 ===== -->
  <g filter="url(#softShadow)">
    <rect x="262" y="90" width="185" height="78" rx="16" fill="url(#greenGrad)"/>
  </g>
  <circle cx="284" cy="112" r="13" fill="#FFFFFF" opacity="0.92"/>
  <text x="284" y="117" text-anchor="middle" font-size="13" font-weight="800" fill="#0F6B4C">2</text>
  <text x="362" y="122" text-anchor="middle" font-size="14.5" font-weight="700" fill="#FFFFFF">Service Catalog</text>
  <text x="362" y="142" text-anchor="middle" font-size="11" fill="#DCEFE6">GET /services (public)</text>

  <path d="M447,129 L494,129" stroke="#0F6B4C" stroke-width="2.5" marker-end="url(#arrow)"/>

  <!-- ===== Stage 3 ===== -->
  <g filter="url(#softShadow)">
    <rect x="494" y="90" width="235" height="78" rx="16" fill="url(#goldGrad)"/>
  </g>
  <circle cx="518" cy="112" r="13" fill="#FFFFFF" opacity="0.92"/>
  <text x="518" y="117" text-anchor="middle" font-size="13" font-weight="800" fill="#8A6634">3</text>
  <text x="618" y="122" text-anchor="middle" font-size="14.5" font-weight="700" fill="#FFFFFF">Resident ID Application</text>
  <text x="618" y="142" text-anchor="middle" font-size="11" fill="#F6EEE1">/service/{id}/apply</text>

  <path d="M729,129 L776,129" stroke="#0F6B4C" stroke-width="2.5" marker-end="url(#arrow)"/>

  <!-- ===== Stage 4 ===== -->
  <g filter="url(#softShadow)">
    <rect x="776" y="90" width="194" height="78" rx="16" fill="url(#greenGrad)"/>
  </g>
  <circle cx="798" cy="112" r="13" fill="#FFFFFF" opacity="0.92"/>
  <text x="798" y="117" text-anchor="middle" font-size="13" font-weight="800" fill="#0F6B4C">4</text>
  <text x="885" y="122" text-anchor="middle" font-size="13.5" font-weight="700" fill="#FFFFFF">Application Tracking</text>
  <text x="885" y="142" text-anchor="middle" font-size="10.5" fill="#DCEFE6">Submitted -&gt; ... -&gt; Completed</text>

  <!-- Down arrow into 3-step form group -->
  <path d="M618,168 L618,200" stroke="#B08D57" stroke-width="2.5" marker-end="url(#arrowGold)"/>
  <text x="618" y="192" text-anchor="middle" font-size="10" fill="#B08D57" font-weight="600"> </text>

  <!-- ===== 3-step application form ===== -->
  <g filter="url(#softShadow)">
    <rect x="368" y="205" width="150" height="62" rx="12" fill="#FFFFFF" stroke="#B08D57" stroke-width="1.75"/>
  </g>
  <circle cx="391" cy="221" r="11" fill="#B08D57"/>
  <text x="391" y="225" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">1</text>
  <text x="452" y="238" text-anchor="middle" font-size="12.5" font-weight="700" fill="#8A6634">Personal Info</text>
  <text x="452" y="254" text-anchor="middle" font-size="10" fill="#9A8A6E">Name · DOB · National ID</text>

  <path d="M518,236 L560,236" stroke="#B08D57" stroke-width="2.25" marker-end="url(#arrowGold)"/>

  <g filter="url(#softShadow)">
    <rect x="560" y="205" width="150" height="62" rx="12" fill="#FFFFFF" stroke="#B08D57" stroke-width="1.75"/>
  </g>
  <circle cx="583" cy="221" r="11" fill="#B08D57"/>
  <text x="583" y="225" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">2</text>
  <text x="644" y="238" text-anchor="middle" font-size="12.5" font-weight="700" fill="#8A6634">Documents</text>
  <text x="644" y="254" text-anchor="middle" font-size="10" fill="#9A8A6E">Upload -&gt; Cloudinary URL</text>

  <path d="M710,236 L752,236" stroke="#B08D57" stroke-width="2.25" marker-end="url(#arrowGold)"/>

  <g filter="url(#softShadow)">
    <rect x="752" y="205" width="160" height="62" rx="12" fill="#FFFFFF" stroke="#B08D57" stroke-width="1.75"/>
  </g>
  <circle cx="775" cy="221" r="11" fill="#B08D57"/>
  <text x="775" y="225" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">3</text>
  <text x="838" y="238" text-anchor="middle" font-size="12.5" font-weight="700" fill="#8A6634">Review &amp; Submit</text>
  <text x="838" y="254" text-anchor="middle" font-size="10" fill="#9A8A6E">Corrections before sending</text>

  <!-- Down into offline layer -->
  <path d="M452,267 L452,305" stroke="#0F6B4C" stroke-width="2.5" marker-end="url(#arrow)"/>
  <path d="M644,267 L644,305" stroke="#0F6B4C" stroke-width="2.5" marker-end="url(#arrow)"/>

  <!-- ===== Offline layer ===== -->
  <g filter="url(#softShadow)">
    <rect x="220" y="313" width="560" height="98" rx="16" fill="url(#offlineGrad)" stroke="#0F6B4C" stroke-width="2" stroke-dasharray="7,5"/>
  </g>
  <circle cx="252" cy="343" r="16" fill="#0F6B4C"/>
  <path d="M244,343 q8,-10 16,0 M247,347 q5,-6 10,0 M250,351 q2,-3 4,0" stroke="#FFFFFF" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <line x1="244" y1="335" x2="260" y2="351" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
  <text x="500" y="340" text-anchor="middle" font-size="15" font-weight="800" fill="#0F6B4C">Offline Layer</text>
  <text x="500" y="362" text-anchor="middle" font-size="11.5" fill="#5B5648">IndexedDB draft autosave · Service Worker cache · Web App Manifest</text>
  <text x="500" y="380" text-anchor="middle" font-size="11" fill="#8A6634" font-weight="600">Editing keeps working while offline — submission is gated until reconnected</text>
  <text x="500" y="398" text-anchor="middle" font-size="10" fill="#9A8A6E">Installable PWA · works on mobile, tablet &amp; desktop</text>

  <!-- Down to submit -->
  <path d="M500,411 L500,442" stroke="#0F6B4C" stroke-width="2.5" marker-end="url(#arrow)"/>

  <!-- ===== Final submit ===== -->
  <g filter="url(#softShadow)">
    <rect x="300" y="448" width="400" height="62" rx="14" fill="url(#greenGrad)"/>
  </g>
  <text x="500" y="474" text-anchor="middle" font-size="13.5" font-weight="700" fill="#FFFFFF">Submit to Spring Boot API (online)</text>
  <text x="500" y="493" text-anchor="middle" font-size="10.5" fill="#DCEFE6">POST /api/v1/applications -&gt; unique reference number returned</text>
</svg>

### <span style="color:#B08D57;">Backend Flow</span>

<svg viewBox="0 0 1000 460" xmlns="http://www.w3.org/2000/svg" font-family="Poppins, Inter, Arial, sans-serif">
  <defs>
    <linearGradient id="bgGrad2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FDFCFA"/>
      <stop offset="100%" stop-color="#F3EFE6"/>
    </linearGradient>
    <linearGradient id="goldGrad2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#CBA36E"/>
      <stop offset="100%" stop-color="#9C7845"/>
    </linearGradient>
    <linearGradient id="greenGrad2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#12805A"/>
      <stop offset="100%" stop-color="#0B4E38"/>
    </linearGradient>
    <linearGradient id="dbGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#B08D57"/>
      <stop offset="100%" stop-color="#8A6634"/>
    </linearGradient>
    <filter id="softShadow2" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#3A2A12" flood-opacity="0.18"/>
    </filter>
    <marker id="arrow2" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto" markerUnits="strokeWidth">
      <path d="M0,0 L0,6 L8,3 z" fill="#B08D57"/>
    </marker>
    <marker id="arrowGreen2" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto" markerUnits="strokeWidth">
      <path d="M0,0 L0,6 L8,3 z" fill="#0F6B4C"/>
    </marker>
  </defs>

  <rect x="0" y="0" width="1000" height="460" rx="18" fill="url(#bgGrad2)"/>

  <text x="500" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#8A6634">Spring Boot API — Backend Flow</text>
  <text x="500" y="60" text-anchor="middle" font-size="12" fill="#8A8272">Every request passes through the JWT filter before it ever reaches business logic</text>

  <!-- Client -->
  <g filter="url(#softShadow2)"><rect x="30" y="86" width="150" height="72" rx="14" fill="#FFFFFF" stroke="#0F6B4C" stroke-width="2"/></g>
  <text x="105" y="116" text-anchor="middle" font-size="13" font-weight="700" fill="#0F6B4C">Client Request</text>
  <text x="105" y="134" text-anchor="middle" font-size="10.5" fill="#666">Bearer JWT header</text>

  <path d="M180,122 L228,122" stroke="#B08D57" stroke-width="2.25" marker-end="url(#arrow2)"/>

  <!-- JWT Filter -->
  <g filter="url(#softShadow2)"><rect x="228" y="86" width="172" height="72" rx="14" fill="url(#goldGrad2)"/></g>
  <text x="314" y="112" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">JWT Auth Filter</text>
  <text x="314" y="130" text-anchor="middle" font-size="10.5" fill="#F6EEE1">Spring Security</text>
  <text x="314" y="146" text-anchor="middle" font-size="9.5" fill="#F6EEE1" font-style="italic">role read live from DB</text>

  <path d="M400,122 L446,122" stroke="#B08D57" stroke-width="2.25" marker-end="url(#arrow2)"/>

  <!-- Controller -->
  <g filter="url(#softShadow2)"><rect x="446" y="86" width="150" height="72" rx="14" fill="#FFFFFF" stroke="#0F6B4C" stroke-width="2"/></g>
  <text x="521" y="112" text-anchor="middle" font-size="13" font-weight="700" fill="#0F6B4C">Controller</text>
  <text x="521" y="130" text-anchor="middle" font-size="10.5" fill="#666">REST endpoint</text>
  <text x="521" y="146" text-anchor="middle" font-size="9.5" fill="#888">DTO validation</text>

  <path d="M596,122 L642,122" stroke="#B08D57" stroke-width="2.25" marker-end="url(#arrow2)"/>

  <!-- Service -->
  <g filter="url(#softShadow2)"><rect x="642" y="86" width="150" height="72" rx="14" fill="#FFFFFF" stroke="#0F6B4C" stroke-width="2"/></g>
  <text x="717" y="112" text-anchor="middle" font-size="13" font-weight="700" fill="#0F6B4C">Service Layer</text>
  <text x="717" y="130" text-anchor="middle" font-size="10.5" fill="#666">business rules</text>
  <text x="717" y="146" text-anchor="middle" font-size="9.5" fill="#888">ref-number generation</text>

  <path d="M792,122 L838,122" stroke="#B08D57" stroke-width="2.25" marker-end="url(#arrow2)"/>

  <!-- Repository -->
  <g filter="url(#softShadow2)"><rect x="838" y="86" width="132" height="72" rx="14" fill="url(#goldGrad2)"/></g>
  <text x="904" y="116" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">Repository</text>
  <text x="904" y="134" text-anchor="middle" font-size="10" fill="#F6EEE1">Spring Data JPA</text>

  <path d="M904,158 L904,196" stroke="#B08D57" stroke-width="2.25" marker-end="url(#arrow2)"/>

  <!-- DB -->
  <g filter="url(#softShadow2)"><rect x="794" y="200" width="220" height="66" rx="14" fill="url(#dbGrad)"/></g>
  <ellipse cx="822" cy="220" rx="10" ry="5" fill="#FFFFFF" opacity="0.85"/>
  <path d="M812,220 L812,232 Q822,238 832,232 L832,220" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity="0.85"/>
  <text x="904" y="228" text-anchor="middle" font-size="13.5" font-weight="700" fill="#FFFFFF">PostgreSQL (Neon)</text>
  <text x="904" y="247" text-anchor="middle" font-size="10" fill="#F6EEE1">users · services · applications</text>

  <!-- Role branch -->
  <path d="M314,158 L314,272" stroke="#0F6B4C" stroke-width="2.25" stroke-dasharray="6,4" marker-end="url(#arrowGreen2)"/>

  <g filter="url(#softShadow2)"><rect x="70" y="278" width="240" height="74" rx="14" fill="#FFFFFF" stroke="#0F6B4C" stroke-width="1.75"/></g>
  <circle cx="94" cy="298" r="10" fill="#0F6B4C"/>
  <text x="94" y="302" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">C</text>
  <text x="200" y="303" text-anchor="middle" font-size="13" font-weight="700" fill="#0F6B4C">Citizen Routes</text>
  <text x="200" y="320" text-anchor="middle" font-size="9.5" fill="#666">/applications, /applications/my</text>
  <text x="200" y="335" text-anchor="middle" font-size="9.5" fill="#666">/users/me/**, /citizen/**</text>

  <g filter="url(#softShadow2)"><rect x="330" y="278" width="240" height="74" rx="14" fill="#FFFFFF" stroke="#B08D57" stroke-width="1.75"/></g>
  <circle cx="354" cy="298" r="10" fill="#B08D57"/>
  <text x="354" y="302" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">A</text>
  <text x="460" y="303" text-anchor="middle" font-size="13" font-weight="700" fill="#8A6634">Admin Routes</text>
  <text x="460" y="320" text-anchor="middle" font-size="9.5" fill="#666">/applications, /applications/{id}/status</text>
  <text x="460" y="335" text-anchor="middle" font-size="9.5" fill="#666">/users/**, /admin/**</text>

  <!-- Response path -->
  <path d="M717,158 L717,400" stroke="#0F6B4C" stroke-width="2" stroke-dasharray="3,3"/>
  <path d="M717,400 L210,400" stroke="#0F6B4C" stroke-width="2"/>
  <path d="M210,400 L210,158" stroke="#0F6B4C" stroke-width="2" marker-end="url(#arrowGreen2)"/>

  <g filter="url(#softShadow2)"><rect x="330" y="378" width="330" height="44" rx="12" fill="url(#greenGrad2)"/></g>
  <text x="495" y="405" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFFFFF">JSON response -&gt; status, reference number, tokens</text>
</svg>

---

## <img src="https://api.iconify.design/lucide/rocket.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Getting Started</span>

### <img src="https://api.iconify.design/lucide/container.svg?color=%23B08D57" width="18" style="vertical-align:-3px;" /> <span style="color:#B08D57;">Option A — Docker (recommended)</span>

**1.** Create a root `.env` from `.env.example`:

```env
NEON_DB_URL=jdbc:postgresql://YOUR-NEON-HOST/YOUR-DATABASE?sslmode=require&channel_binding=require
NEON_DB_USERNAME=YOUR-NEON-USERNAME
NEON_DB_PASSWORD=YOUR-NEON-PASSWORD
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

**2.** Launch the full stack:

```powershell
docker compose up --build -d
```

<table width="100%">
<tr><th style="background:#0F6B4C;color:#fff;">Service</th><th style="background:#0F6B4C;color:#fff;">Address</th></tr>
<tr><td>Frontend</td><td><code>http://localhost:3001</code></td></tr>
<tr><td>Backend API</td><td><code>http://localhost:8080/api/v1</code></td></tr>
<tr><td>Swagger UI</td><td><code>http://localhost:8080/swagger-ui/index.html</code></td></tr>
<tr><td>OpenAPI JSON</td><td><code>http://localhost:8080/v3/api-docs</code></td></tr>
</table>

```powershell
docker compose ps
docker compose logs -f backend
docker compose logs -f frontend
docker compose down
```

<sub>Frontend and backend talk over the <code>portal</code> Docker network. Neon is the DB provider — no local Postgres container needed.</sub>

### <img src="https://api.iconify.design/lucide/terminal.svg?color=%23B08D57" width="18" style="vertical-align:-3px;" /> <span style="color:#B08D57;">Option B — Local Development</span>

<table width="100%">
<tr>
<td width="50%" valign="top">

**Backend**
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

</td>
<td width="50%" valign="top">

**Frontend**
```powershell
cd frontend
npm ci
npm run dev
```

</td>
</tr>
</table>

<sub>Key frontend deps: <code>@tanstack/react-query</code> · <code>zustand</code> · <code>lucide-react</code></sub>

---

## <img src="https://api.iconify.design/lucide/settings-2.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Environment Variables</span>

<table width="100%">
<tr><th style="background:#0F6B4C;color:#fff;">Variable</th><th style="background:#0F6B4C;color:#fff;">Used By</th><th style="background:#0F6B4C;color:#fff;">Description</th></tr>
<tr><td><code>NEON_DB_URL</code></td><td>Backend</td><td>JDBC connection string for the Neon PostgreSQL instance, including <code>sslmode=require</code></td></tr>
<tr><td><code>NEON_DB_USERNAME</code></td><td>Backend</td><td>Database username for Neon</td></tr>
<tr><td><code>NEON_DB_PASSWORD</code></td><td>Backend</td><td>Database password for Neon</td></tr>
<tr><td><code>CORS_ALLOWED_ORIGINS</code></td><td>Backend</td><td>Comma-separated list of origins allowed to call the API (frontend dev/prod URLs)</td></tr>
<tr><td><code>JWT_SECRET</code></td><td>Backend</td><td>Signing secret for issued JWTs — set a long random value per environment</td></tr>
<tr><td><code>JWT_EXPIRATION_MS</code></td><td>Backend</td><td>Token lifetime in milliseconds before re-authentication is required</td></tr>
<tr><td><code>NEXT_PUBLIC_API_BASE_URL</code></td><td>Frontend</td><td>Base URL the Next.js app calls, e.g. <code>http://localhost:8080/api/v1</code></td></tr>
</table>

<sub>Keep real values only in your local <code>.env</code> (git-ignored) — <code>.env.example</code> should hold placeholders only.</sub>

---

## <img src="https://api.iconify.design/lucide/file-edit.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Application Workflow</span>

<div align="center" style="color:#0F6B4C;"><code>/service/{serviceId}/apply</code></div>

<br/>

<table width="100%">
<tr><th style="background:#B08D57;color:#fff;">Step</th><th style="background:#B08D57;color:#fff;">Name</th><th style="background:#B08D57;color:#fff;">Details</th></tr>
<tr><td align="center">1</td><td><b>Personal Information</b></td><td>Full name, date of birth, gender, national ID, phone, address</td></tr>
<tr><td align="center">2</td><td><b>Documents</b></td><td>Select supporting files — uploaded to Cloudinary, URLs stored in <code>documentUrls</code></td></tr>
<tr><td align="center">3</td><td><b>Review & Submit</b></td><td>Review full form, make corrections, submit</td></tr>
</table>

- <img src="https://api.iconify.design/lucide/check.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Client-side validation runs in the browser
- <img src="https://api.iconify.design/lucide/check.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> The backend **re-validates** the same rules — requests can't bypass the UI
- <img src="https://api.iconify.design/lucide/ticket.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> On success the citizen gets a **unique reference number**; status starts as `PENDING`

---

## <img src="https://api.iconify.design/lucide/wifi-off.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Offline Behavior & PWA</span>

<table width="100%">
<tr><th style="background:#0F6B4C;color:#fff;">Capability</th><th style="background:#0F6B4C;color:#fff;">Offline?</th></tr>
<tr><td>Open the application</td><td align="center"><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="16"/></td></tr>
<tr><td>View cached service info</td><td align="center"><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="16"/></td></tr>
<tr><td>Open a saved application draft</td><td align="center"><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="16"/></td></tr>
<tr><td>Continue editing the form</td><td align="center"><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="16"/></td></tr>
<tr><td>Save changes locally (IndexedDB)</td><td align="center"><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="16"/></td></tr>
<tr><td>Submit the application</td><td align="center"><img src="https://api.iconify.design/lucide/x-circle.svg?color=%23DC2626" width="16"/> <sub>connection required — clearly messaged</sub></td></tr>
</table>

**<img src="https://api.iconify.design/lucide/smartphone.svg?color=%230F6B4C" width="16" style="vertical-align:-3px;"/> PWA essentials**
- Web App Manifest
- Service Worker caching the app shell + key routes
- Installable on mobile — no app store needed
- Offline draft autosave via IndexedDB, restored automatically on reopen

---

## <img src="https://api.iconify.design/lucide/folder.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Document Storage</span>

Documents are uploaded to **Cloudinary**; PostgreSQL never stores the binary file, only the resulting URL.

<table width="100%"><tr><td style="background:#F5F3EE;border-left:6px solid #0F6B4C;padding:14px;">

<img src="https://api.iconify.design/lucide/cloud-upload.svg?color=%230F6B4C" width="16" style="vertical-align:-3px;"/> **How it works**

1. The citizen selects supporting files during **Step 2 — Documents**
2. Each file is uploaded directly to **Cloudinary**
3. Cloudinary returns a hosted URL for the uploaded file
4. That URL is stored in `documentUrls` on the `applications` row in PostgreSQL

</td></tr></table>

<sub><img src="https://api.iconify.design/lucide/info.svg?color=%23B08D57" width="12" style="vertical-align:-1px;"/> Keeps DB records small — Postgres holds only links, while Cloudinary handles storage, delivery, and transformations.</sub>

---

## <img src="https://api.iconify.design/lucide/database.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Database Schema</span>

Hibernate manages schema via `spring.jpa.hibernate.ddl-auto=update`:

`users` · `government_services` · `applications`

<img src="https://api.iconify.design/lucide/lock.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> A **unique constraint on `(user_id, service_id)`** on `applications` stops a citizen applying twice for the same service.

`DataInitializer` seeds two sample services when missing — it does **not** create users or applications.

```sql
SELECT * FROM users;
SELECT * FROM government_services;
SELECT * FROM applications;
```

---

## <img src="https://api.iconify.design/lucide/table.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Data Model</span>

### <span style="color:#B08D57;">users</span>

<table width="100%">
<tr><th style="background:#B08D57;color:#fff;">Field</th><th style="background:#B08D57;color:#fff;">Type</th><th style="background:#B08D57;color:#fff;">Notes</th></tr>
<tr><td><code>id</code></td><td>Long</td><td>Primary key</td></tr>
<tr><td><code>fullName</code></td><td>String</td><td>Required</td></tr>
<tr><td><code>email</code></td><td>String</td><td>Unique, used for login</td></tr>
<tr><td><code>phone</code></td><td>String</td><td>Optional contact number</td></tr>
<tr><td><code>password</code></td><td>String</td><td>Hashed, never returned by the API</td></tr>
<tr><td><code>role</code></td><td>Enum</td><td><code>CITIZEN</code> or <code>ADMIN</code></td></tr>
</table>

### <span style="color:#B08D57;">government_services</span>

<table width="100%">
<tr><th style="background:#B08D57;color:#fff;">Field</th><th style="background:#B08D57;color:#fff;">Type</th><th style="background:#B08D57;color:#fff;">Notes</th></tr>
<tr><td><code>id</code></td><td>Long</td><td>Primary key</td></tr>
<tr><td><code>name</code></td><td>String</td><td>e.g. "New Resident ID Card"</td></tr>
<tr><td><code>description</code></td><td>String</td><td>Shown in the catalog</td></tr>
<tr><td><code>requiredDocuments</code></td><td>String</td><td>List of documents citizens must reference</td></tr>
<tr><td><code>processingTime</code></td><td>String</td><td>Estimated turnaround shown to citizens</td></tr>
<tr><td><code>active</code></td><td>Boolean</td><td>Controls catalog visibility</td></tr>
</table>

### <span style="color:#B08D57;">applications</span>

<table width="100%">
<tr><th style="background:#B08D57;color:#fff;">Field</th><th style="background:#B08D57;color:#fff;">Type</th><th style="background:#B08D57;color:#fff;">Notes</th></tr>
<tr><td><code>id</code></td><td>Long</td><td>Primary key</td></tr>
<tr><td><code>referenceNumber</code></td><td>String</td><td>Unique, generated on submission</td></tr>
<tr><td><code>userId</code></td><td>Long</td><td>FK → <code>users.id</code></td></tr>
<tr><td><code>serviceId</code></td><td>Long</td><td>FK → <code>government_services.id</code></td></tr>
<tr><td><code>fullName</code>, <code>dateOfBirth</code>, <code>gender</code>, <code>nationalId</code>, <code>phone</code>, <code>address</code></td><td>—</td><td>Step 1 form fields</td></tr>
<tr><td><code>documentUrls</code></td><td>String</td><td>Step 2 — Cloudinary URL(s) for the uploaded documents</td></tr>
<tr><td><code>message</code></td><td>String</td><td>Optional note from the applicant</td></tr>
<tr><td><code>status</code></td><td>Enum</td><td><code>PENDING → UNDER_REVIEW → APPROVED → COMPLETED</code></td></tr>
<tr><td><code>submittedAt</code></td><td>Timestamp</td><td>Set on creation</td></tr>
</table>

<sub><code>(user_id, service_id)</code> carries a unique constraint — one application per citizen per service.</sub>

---

## <img src="https://api.iconify.design/lucide/key.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Authentication & Authorization</span>

Stateless **JWT** auth:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

- Registration always creates a `CITIZEN` account
- Admins are provisioned via a controlled admin process / DB update
- The JWT filter reads the **current role from the database** — a role change takes effect immediately, even for an already-issued token

<table width="100%">
<tr><th style="background:#0F6B4C;color:#fff;">Access</th><th style="background:#0F6B4C;color:#fff;">Routes</th></tr>
<tr><td><img src="https://api.iconify.design/lucide/globe.svg?color=%232563EB" width="14" style="vertical-align:-2px;"/> <b>Public</b></td><td><code>POST /auth/register</code> · <code>POST /auth/login</code> · <code>GET /services</code> · <code>GET /services/**</code> · Swagger/OpenAPI docs</td></tr>
<tr><td><img src="https://api.iconify.design/lucide/user.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> <b>Citizen</b></td><td><code>POST /applications</code> · <code>GET /applications/my</code> · <code>GET /applications/my/{id}</code> · <code>/users/me/**</code> · <code>/citizen/**</code></td></tr>
<tr><td><img src="https://api.iconify.design/lucide/shield-check.svg?color=%23B08D57" width="14" style="vertical-align:-2px;"/> <b>Administrator</b></td><td><code>GET /applications</code> · <code>GET /applications/{id}</code> · <code>PATCH /applications/{id}/status</code> · service CRUD · <code>/users/**</code> · <code>/admin/**</code></td></tr>
</table>

---

## <img src="https://api.iconify.design/lucide/plug.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">API Reference</span>

<sub>Base URL: <code>/api/v1</code></sub>

### <img src="https://api.iconify.design/lucide/key.svg?color=%23B08D57" width="16" style="vertical-align:-3px;"/> <span style="color:#B08D57;">Authentication</span>
```
POST /auth/register
POST /auth/login
```

### <img src="https://api.iconify.design/lucide/folder-open.svg?color=%23B08D57" width="16" style="vertical-align:-3px;"/> <span style="color:#B08D57;">Government Services</span>
```
GET    /services
GET    /services/active
GET    /services/inactive
GET    /services/{id}
POST   /services                    [ADMIN]
PUT    /services/{id}                [ADMIN]
DELETE /services/{id}                [ADMIN]
DELETE /services/{id}/permanent      [ADMIN]
PATCH  /services/{id}/activate       [ADMIN]
```

### <img src="https://api.iconify.design/lucide/send.svg?color=%23B08D57" width="16" style="vertical-align:-3px;"/> <span style="color:#B08D57;">Applications</span>
```
POST  /applications                              [CITIZEN]
GET   /applications/my                            [CITIZEN]
GET   /applications/my/{id}                        [CITIZEN]
GET   /applications                                [ADMIN]
GET   /applications/{id}                           [ADMIN]
PATCH /applications/{id}/status?status=APPROVED    [ADMIN]
```

### <img src="https://api.iconify.design/lucide/users.svg?color=%23B08D57" width="16" style="vertical-align:-3px;"/> <span style="color:#B08D57;">Users</span>
```
GET    /users/me
DELETE /users/me
PUT    /users/me/change-password
GET    /users                            [ADMIN]
GET    /users/{id}                       [ADMIN]
PATCH  /users/{id}/role?role=ADMIN       [ADMIN]
DELETE /users/{id}                       [ADMIN]
GET    /users/search?email=user@example.com   [ADMIN]
GET    /users/role/{role}                [ADMIN]
GET    /users/exists?email=user@example.com   [ADMIN]
```

---

## <img src="https://api.iconify.design/lucide/alert-triangle.svg?color=%23F59E0B" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Error Handling</span>

The API returns a consistent JSON error shape for handled exceptions:

```json
{
  "timestamp": "2026-08-31T10:15:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "nationalId is required",
  "path": "/api/v1/applications"
}
```

<table width="100%">
<tr><th style="background:#0F6B4C;color:#fff;">Status</th><th style="background:#0F6B4C;color:#fff;">Meaning</th></tr>
<tr><td><code>400</code></td><td>Validation failure — check the message field for the offending field</td></tr>
<tr><td><code>401</code></td><td>Missing or invalid JWT</td></tr>
<tr><td><code>403</code></td><td>Valid JWT but insufficient role (e.g. citizen calling an admin route)</td></tr>
<tr><td><code>404</code></td><td>Resource not found (unknown service/application/user id)</td></tr>
<tr><td><code>409</code></td><td>Conflict — e.g. duplicate application for the same <code>(user_id, service_id)</code></td></tr>
<tr><td><code>500</code></td><td>Unexpected server error — check backend logs</td></tr>
</table>

---

## <img src="https://api.iconify.design/lucide/flask-conical.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Postman Test Collection</span>

A ready-to-import collection is embedded below — copy the JSON block into a file named `resident-id-portal.postman_collection.json` and import it into Postman.

<details>
<summary><b style="color:#B08D57;">Show Postman collection JSON</b></summary>

```json
{
  "info": {
    "name": "Resident ID Portal API",
    "description": "Test flow for the Government eService Resident ID Portal — register, log in, browse services, submit an application, and track/administer it.",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    { "key": "baseUrl", "value": "http://localhost:8080/api/v1" },
    { "key": "citizenToken", "value": "" },
    { "key": "adminToken", "value": "" },
    { "key": "serviceId", "value": "1" },
    { "key": "applicationId", "value": "1" }
  ],
  "item": [
    {
      "name": "1. Auth",
      "item": [
        {
          "name": "Register Citizen",
          "request": {
            "method": "POST",
            "header": [{ "key": "Content-Type", "value": "application/json" }],
            "url": "{{baseUrl}}/auth/register",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"fullName\": \"Test Citizen\",\n  \"email\": \"citizen@example.com\",\n  \"phone\": \"5551234567\",\n  \"password\": \"Password123!\"\n}"
            }
          }
        },
        {
          "name": "Login Citizen",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "const json = pm.response.json();",
                  "if (json.token) { pm.collectionVariables.set('citizenToken', json.token); }"
                ]
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [{ "key": "Content-Type", "value": "application/json" }],
            "url": "{{baseUrl}}/auth/login",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"citizen@example.com\",\n  \"password\": \"Password123!\"\n}"
            }
          }
        },
        {
          "name": "Login Admin",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "const json = pm.response.json();",
                  "if (json.token) { pm.collectionVariables.set('adminToken', json.token); }"
                ]
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [{ "key": "Content-Type", "value": "application/json" }],
            "url": "{{baseUrl}}/auth/login",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"admin@example.com\",\n  \"password\": \"AdminPass123!\"\n}"
            }
          }
        }
      ]
    },
    {
      "name": "2. Services",
      "item": [
        {
          "name": "List Active Services",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/services/active"
          }
        },
        {
          "name": "Get Service by Id",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/services/{{serviceId}}"
          }
        }
      ]
    },
    {
      "name": "3. Applications (Citizen)",
      "item": [
        {
          "name": "Submit Resident ID Application",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "const json = pm.response.json();",
                  "if (json.id) { pm.collectionVariables.set('applicationId', json.id); }"
                ]
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [
              { "key": "Content-Type", "value": "application/json" },
              { "key": "Authorization", "value": "Bearer {{citizenToken}}" }
            ],
            "url": "{{baseUrl}}/applications",
            "body": {
              "mode": "raw",
              "raw": "{\n  \"serviceId\": {{serviceId}},\n  \"fullName\": \"Test Citizen\",\n  \"dateOfBirth\": \"1990-01-15\",\n  \"gender\": \"OTHER\",\n  \"nationalId\": \"RID123456\",\n  \"phone\": \"5551234567\",\n  \"address\": \"1 Government Street\",\n  \"documentUrls\": \"https://res.cloudinary.com/demo/image/upload/v1/national-id.pdf\",\n  \"message\": \"Resident ID application\"\n}"
            }
          }
        },
        {
          "name": "List My Applications",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{citizenToken}}" }],
            "url": "{{baseUrl}}/applications/my"
          }
        },
        {
          "name": "Get My Application by Id",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{citizenToken}}" }],
            "url": "{{baseUrl}}/applications/my/{{applicationId}}"
          }
        }
      ]
    },
    {
      "name": "4. Applications (Admin)",
      "item": [
        {
          "name": "List All Applications",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{adminToken}}" }],
            "url": "{{baseUrl}}/applications"
          }
        },
        {
          "name": "Update Application Status",
          "request": {
            "method": "PATCH",
            "header": [{ "key": "Authorization", "value": "Bearer {{adminToken}}" }],
            "url": "{{baseUrl}}/applications/{{applicationId}}/status?status=UNDER_REVIEW"
          }
        }
      ]
    }
  ]
}
```

</details>

### <span style="color:#B08D57;">Import</span>

1. Open Postman → **Import** → select `resident-id-portal.postman_collection.json`
2. Confirm the collection variable `baseUrl` matches your environment (`http://localhost:8080/api/v1` by default)
3. Run folder **1. Auth → Login Citizen / Login Admin** first — the collection auto-captures `citizenToken` and `adminToken` into variables via a test script

<p align="center">
  <img src="Screenshot 2026-08-31 094059.png" width="850" alt="Postman testing the Government-service-portal collection — creating a service via POST /api/v1/services" />
</p>
<p align="center"><sub><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="12" style="vertical-align:-1px;"/> <b>201 Created</b> — <code>POST /api/v1/services</code> tested live in Postman against the <b>Government-service-portal</b> collection</sub></p>

### <span style="color:#B08D57;">Suggested run order</span>

<table width="100%">
<tr><th style="background:#B08D57;color:#fff;">Order</th><th style="background:#B08D57;color:#fff;">Request</th><th style="background:#B08D57;color:#fff;">Verifies</th></tr>
<tr><td align="center">1</td><td>Register Citizen</td><td>Account creation, default <code>CITIZEN</code> role</td></tr>
<tr><td align="center">2</td><td>Login Citizen</td><td>JWT issuance · token saved to <code>{{citizenToken}}</code></td></tr>
<tr><td align="center">3</td><td>List Active Services</td><td>Public catalog endpoint</td></tr>
<tr><td align="center">4</td><td>Submit Resident ID Application</td><td>Validation, reference number, <code>PENDING</code> status</td></tr>
<tr><td align="center">5</td><td>List My Applications</td><td>Citizen-scoped tracking view</td></tr>
<tr><td align="center">6</td><td>Login Admin</td><td>Admin JWT saved to <code>{{adminToken}}</code></td></tr>
<tr><td align="center">7</td><td>List All Applications</td><td>Admin-only visibility across citizens</td></tr>
<tr><td align="center">8</td><td>Update Application Status</td><td>Status transition, e.g. <code>UNDER_REVIEW</code></td></tr>
</table>

### <span style="color:#B08D57;">Manual examples</span> (same requests, inline)

<details open>
<summary><b style="color:#B08D57;">Register</b></summary>

```http
POST http://localhost:8080/api/v1/auth/register
Content-Type: application/json

{
  "fullName": "Test Citizen",
  "email": "citizen@example.com",
  "phone": "5551234567",
  "password": "Password123!"
}
```
</details>

<details open>
<summary><b style="color:#B08D57;">Login</b></summary>

```http
POST http://localhost:8080/api/v1/auth/login
Content-Type: application/json

{
  "email": "citizen@example.com",
  "password": "Password123!"
}
```
> Copy the returned `token` → set **Authorization → Bearer Token** for protected requests.
</details>

<details open>
<summary><b style="color:#B08D57;">Submit an Application</b></summary>

```http
POST http://localhost:8080/api/v1/applications
Authorization: Bearer YOUR_CITIZEN_TOKEN
Content-Type: application/json

{
  "serviceId": 1,
  "fullName": "Test Citizen",
  "dateOfBirth": "1990-01-15",
  "gender": "OTHER",
  "nationalId": "RID123456",
  "phone": "5551234567",
  "address": "1 Government Street",
  "documentUrls": "https://res.cloudinary.com/demo/image/upload/v1/national-id.pdf",
  "message": "Resident ID application"
}
```
</details>

<details>
<summary><b style="color:#B08D57;">Review Applications (Admin)</b></summary>

```http
GET http://localhost:8080/api/v1/applications
Authorization: Bearer YOUR_ADMIN_TOKEN
```
</details>

<details>
<summary><b style="color:#B08D57;">Update Application Status (Admin)</b></summary>

```http
PATCH http://localhost:8080/api/v1/applications/1/status?status=UNDER_REVIEW
Authorization: Bearer YOUR_ADMIN_TOKEN
```
</details>

---

## <img src="https://api.iconify.design/lucide/monitor.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Frontend Pages</span>

<table width="100%">
<tr>
<td width="50%" valign="top" style="background:#F5F3EE;padding:14px;border-radius:6px;">

### <img src="https://api.iconify.design/lucide/user.svg?color=%230F6B4C" width="16" style="vertical-align:-3px;"/> <span style="color:#0F6B4C;">Citizen</span>
- `/dashboard/citizen`
- `/services`
- `/service/{id}/apply`
- `/citizen/applications`
- `/citizen/applications/{id}`
- `/citizen/profile`

<img src="Screenshot 2026-08-31 095053.png" width="100%" style="border-radius:6px;margin-top:8px;" alt="Citizen dashboard" />

</td>
<td width="50%" valign="top" style="background:#F5F3EE;padding:14px;border-radius:6px;">

### <img src="https://api.iconify.design/lucide/shield-check.svg?color=%23B08D57" width="16" style="vertical-align:-3px;"/> <span style="color:#B08D57;">Administrator</span>
- `/dashboard/admin`
- `/dashboard/admin/applications`
- `/dashboard/admin/applications/{id}`
- `/dashboard/admin/users`
- `/dashboard/admin/settings`

<img src="Screenshot 2026-08-31 095116.png" width="100%" style="border-radius:6px;margin-top:8px;" alt="Admin dashboard" />

</td>
</tr>
</table>

<sub>The desktop sidebar is shared across dashboard pages and stays visible on application, user, settings, service, profile, and application-detail pages.</sub>

---

## <img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Validation & Testing</span>

```powershell
# Frontend
cd frontend
npm run build

# Backend
cd backend
.\mvnw.cmd clean package -DskipTests

# Docker
docker compose build
```

**Functional coverage**

- [ ] Registration  · [ ] Login  · [ ] JWT authentication
- [ ] Service listing  · [ ] Application form (all 3 steps)
- [ ] Offline draft saving  · [ ] Draft restoration
- [ ] Offline application loading  · [ ] Application submission
- [ ] Application tracking  · [ ] Mobile responsiveness
- [ ] Postman collection run (all 8 requests, see above)

---

## <img src="https://api.iconify.design/lucide/wrench.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Troubleshooting</span>

<table width="100%">
<tr><th style="background:#B08D57;color:#fff;">Symptom</th><th style="background:#B08D57;color:#fff;">Likely Cause</th><th style="background:#B08D57;color:#fff;">Fix</th></tr>
<tr><td>Backend fails to connect to DB</td><td>Wrong/expired Neon credentials or missing <code>sslmode=require</code></td><td>Re-check <code>.env</code> against the Neon dashboard connection string</td></tr>
<tr><td><code>401 Unauthorized</code> on every request</td><td>Missing/expired JWT, or clock skew</td><td>Log in again and resend the fresh <code>Bearer</code> token</td></tr>
<tr><td><code>403 Forbidden</code> on admin routes</td><td>Account role is still <code>CITIZEN</code></td><td>Promote via <code>PATCH /users/{id}/role?role=ADMIN</code> using an existing admin, or update the DB directly</td></tr>
<tr><td>CORS errors in the browser console</td><td>Frontend origin missing from <code>CORS_ALLOWED_ORIGINS</code></td><td>Add the exact origin (protocol + host + port) and restart the backend</td></tr>
<tr><td>Draft not restoring after refresh</td><td>Service Worker not registered, or IndexedDB blocked (private/incognito mode)</td><td>Check DevTools → Application → Service Workers, and avoid private browsing for testing</td></tr>
<tr><td>Submit button does nothing while offline</td><td>Expected behavior</td><td>The app should show a "connection required" message — reconnect and retry</td></tr>
<tr><td>PWA install prompt never appears</td><td>Manifest not served, or HTTPS missing in production</td><td>Verify <code>manifest.json</code> is reachable and the app is served over HTTPS (or <code>localhost</code>)</td></tr>
</table>

---

## <img src="https://api.iconify.design/lucide/folder-tree.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Project Structure</span>

```text
.
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/com/example/backend/
│       ├── config/          # CORS, security, OpenAPI, sample data
│       ├── controller/      # REST endpoints
│       ├── dto/             # Request and response models
│       ├── entity/          # JPA entities and enums
│       ├── exception/       # API error handling
│       ├── repository/      # Spring Data repositories
│       ├── security/        # JWT authentication filter
│       └── service/         # Application and business services
├── frontend/
│   ├── Dockerfile
│   ├── app/                 # Next.js pages and routes
│   ├── components/          # Shared dashboard UI
│   └── services/            # API clients, hooks, stores, and types
├── .env.example
├── docker-compose.yml
└── README.md
```

---

## <img src="https://api.iconify.design/lucide/shield.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Security Notes</span>

- Keep `.env` out of source control
- Rotate Neon credentials if ever exposed
- Restrict Cloudinary access (signed/authenticated delivery) for production documents
- Use HTTPS + strong external secret management in production
- Review and enable database Row Level Security when needed

---

## <img src="https://api.iconify.design/lucide/map.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Roadmap</span>

- [ ] Additional government services beyond the Resident ID Card
- [ ] Signed/authenticated Cloudinary delivery URLs, restricted to the applicant + administrators
- [ ] Email/SMS notifications on status change
- [ ] Admin analytics dashboard (applications by status, processing time)
- [ ] Refresh tokens / silent re-authentication
- [ ] Automated CI pipeline (build, test, Docker image publish)

---

## <img src="https://api.iconify.design/lucide/flag.svg?color=%230F6B4C" width="20" style="vertical-align:-4px;" /> <span style="color:#0F6B4C;">Expected Result Checklist</span>

<img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Register an account
<br/><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Log in securely
<br/><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> View available services
<br/><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Select the Resident ID Card service
<br/><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Fill in the application form
<br/><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Progress saved automatically
<br/><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Continue working offline
<br/><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Reopen the application & restore the saved draft
<br/><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Submit once back online
<br/><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Receive an application reference number
<br/><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Track the application status
<br/><img src="https://api.iconify.design/lucide/check-circle-2.svg?color=%230F6B4C" width="14" style="vertical-align:-2px;"/> Install the application as a PWA on mobile

<br/>

<div align="center">

<img src="https://img.shields.io/badge/Demonstrates-Next.js%20·%20Spring%20Boot%20·%20PostgreSQL%20·%20JWT%20·%20PWA%20·%20Docker-0F6B4C?style=for-the-badge&labelColor=1a1a1a" />

<br/><br/>

<sub style="color:#B08D57;">OTECH Engineering — Practical Assignment</sub>

</div>
