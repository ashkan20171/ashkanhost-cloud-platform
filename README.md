# AshkanHost

### Cloud Hosting & Infrastructure Management Platform

AshkanHost is a full-stack, bilingual cloud hosting and infrastructure management platform designed to bring hosting operations, customer services, billing, support, infrastructure monitoring, developer APIs and secure OAuth workflows into a unified platform.

Built with **Next.js, React, TypeScript and PostgreSQL**, the project focuses on scalable architecture, security-first engineering, maintainability and a premium user experience.

> **Project status:** Active development — Phase 58

---

## ✨ Why AshkanHost?

Modern hosting platforms require much more than a control panel.

AshkanHost brings together:

- Cloud hosting management
- Customer self-service
- Domain & DNS management
- Billing & subscriptions
- Support & ticketing
- Infrastructure monitoring
- Incident response
- Backup & disaster recovery
- SLA management
- Analytics & business intelligence
- Notifications & integrations
- Developer APIs
- API keys & rate limiting
- OpenAPI documentation
- OAuth 2.0
- PKCE
- OAuth consent management
- Token lifecycle security
- Application lifecycle management
- Client secret rotation
- Audit & security events
- PWA / mobile experience
- AI-assisted support capabilities

The goal is to create a platform that combines **customer experience, infrastructure operations and developer experience** in one coherent architecture.

---

## 🚀 Core Capabilities

### Customer Platform

- Customer dashboard
- Hosting service management
- Domain management
- DNS records
- Subscription management
- Billing & invoices
- Support tickets
- Notifications
- Account health
- Customer command center
- SLA self-service
- Privacy & data rights
- Connected application management

### Infrastructure

- Server inventory
- Hosting provisioning foundation
- Provider adapters
- Infrastructure monitoring
- Health checks
- Incident detection
- Maintenance windows
- Incident response
- Remediation queues
- Backup & recovery control plane
- Disaster recovery planning
- RPO / RTO tracking
- Public service status

### Developer Platform

- Developer applications
- API keys
- Scoped permissions
- API usage analytics
- Rate limiting
- OpenAPI 3.0.3
- API explorer
- Webhooks
- HMAC-SHA256 signed events
- OAuth 2.0 Authorization Code flow
- S256 PKCE
- OAuth consent management
- Access token lifecycle
- Refresh token rotation
- Token revocation
- Token introspection
- Refresh-token family reuse detection
- OAuth security events
- Application enable/disable
- Client secret rotation

---

## 🔐 Security Architecture

Security is treated as a first-class architectural concern.

AshkanHost includes:

- Role-Based Access Control
- Permission-based authorization
- Secure password hashing
- Session-based authentication
- OAuth 2.0
- PKCE with S256
- HTTPS redirect URI validation
- Scoped access tokens
- Refresh token rotation
- Token revocation
- Refresh-token reuse detection
- OAuth consent management
- API key hashing
- API rate limiting
- HMAC-SHA256 webhook signatures
- Audit logging
- Security event logging
- Secret rotation
- Provider credentials kept server-side
- Privacy and data-rights workflows

Sensitive infrastructure credentials are intentionally kept outside the public/client-side environment.

---

## 🧩 Technology Stack

| Area | Technology |
|---|---|
| Frontend | React |
| Framework | Next.js |
| Language | TypeScript |
| Database | PostgreSQL |
| Authentication | Custom session-based authentication |
| Authorization | RBAC + permissions |
| API | Next.js Route Handlers |
| OAuth | OAuth 2.0 + PKCE |
| API Documentation | OpenAPI 3.0.3 |
| Webhooks | HMAC-SHA256 |
| Styling | Custom responsive UI |
| Internationalization | next-intl |
| PWA | Web App Manifest + Service Worker |
| Infrastructure Workers | Node.js |
| Containerization | Docker |
| Database Migrations | SQL migration system |

---

## 🌍 Internationalization

AshkanHost is designed as a bilingual platform.

### Persian

- RTL interface
- Persian-first customer experience
- Localized UI
- Persian-oriented date/currency presentation

### English

- LTR interface
- International customer experience
- English UI
- International formatting

The architecture is designed so additional locales can be introduced without restructuring the core application.

---

## 🎨 Product Experience

The platform is not designed as a basic administration dashboard.

The UI focuses on:

- Premium visual hierarchy
- Responsive layouts
- Dark/light visual surfaces
- Glass-style components
- Motion and micro-interactions
- Accessible navigation
- Mobile-first considerations
- RTL/LTR support
- Consistent design language
- Customer-facing and administrative experiences

The public website also includes:

- Premium header
- Announcement bar
- Hero slider
- Product storytelling
- Infrastructure sections
- Hosting and VPS presentation
- Security center
- AI experience
- Pricing presentation
- Customer testimonials
- Global footer
- Public service status

---

## 🏗️ Architecture

The project follows a modular full-stack architecture.

```text
AshkanHost
│
├── Next.js Application
│   ├── Public Website
│   ├── Customer Portal
│   ├── Admin Portal
│   ├── Developer Portal
│   └── OAuth Experience
│
├── API Layer
│   ├── Authentication
│   ├── Customer APIs
│   ├── Admin APIs
│   ├── Developer APIs
│   └── OAuth APIs
│
├── Server Layer
│   ├── Authentication
│   ├── Authorization
│   ├── Security
│   ├── Rate Limiting
│   ├── Notifications
│   └── Provider Adapters
│
├── PostgreSQL
│   ├── Customers
│   ├── Services
│   ├── Billing
│   ├── Support
│   ├── Infrastructure
│   ├── Monitoring
│   ├── Security
│   └── OAuth
│
└── Background Workers
    ├── Provisioning
    ├── Monitoring
    ├── Incident Response
    ├── Backup & Recovery
    ├── Notifications
    ├── SLA
    └── Webhook Delivery
```

---

## 🔄 OAuth 2.0 Security Flow

The current platform implements a security-oriented OAuth architecture:

```text
Developer Application
        │
        ▼
Authorization Request
        │
        ▼
PKCE S256 Validation
        │
        ▼
User Authentication
        │
        ▼
Consent Screen
        │
   ┌────┴────┐
   │         │
 Approve    Deny
   │         │
   ▼         ▼
Auth Code  access_denied
   │
   ▼
Token Endpoint
   │
   ├── Access Token
   └── Refresh Token
            │
            ▼
     Rotation / Reuse
        Detection
```

---

## 📊 Platform Operations

AshkanHost includes operational foundations for:

- Infrastructure health
- Service availability
- Incident management
- Maintenance windows
- Backup verification
- Disaster recovery
- SLA measurement
- Service credits
- Customer health
- Business intelligence
- Security auditing

The architecture intentionally avoids fabricating infrastructure telemetry or provider state when a real external provider signal is unavailable.

---

## 🔌 Integration Architecture

Provider-specific infrastructure is isolated behind integration boundaries.

Examples include:

- Hosting providers
- WHM/cPanel environments
- Backup providers
- Payment providers
- Domain registrars
- Monitoring systems
- External notification providers

This allows provider integrations to evolve without tightly coupling the core domain logic to one vendor.

---

## 🛠️ Local Development

### Requirements

- Node.js
- PostgreSQL
- npm
- Docker (optional)

### Installation

```bash
git clone https://github.com/<your-username>/ashkanhost-cloud-platform.git

cd ashkanhost-cloud-platform

npm install
```

Create the environment file:

```bash
cp .env.example .env.local
```

Configure:

```env
DATABASE_URL=
AUTH_SECRET=
```

Run migrations:

```bash
npm run db:migrate
```

Start development:

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

---

## 🐳 Docker

AshkanHost also includes Docker support.

```bash
docker compose up --build -d
```

Then apply migrations:

```bash
docker compose exec ashkanhost npm run db:migrate
```

---

## 🧪 Validation

After installing dependencies and configuring the environment:

```bash
npm run typecheck
npm run lint
npm run build
```

Background workers can be executed independently where required.

---

## 📈 Development Roadmap

AshkanHost is being developed incrementally through structured phases.

Current milestones include:

- Foundation & UI
- Authentication & RBAC
- Customer hosting
- Domains & DNS
- Billing
- Support
- AI-assisted support
- Notifications
- Administration
- Analytics
- Security & compliance
- Infrastructure monitoring
- Incident response
- Backup & disaster recovery
- Public status
- SLA management
- Customer health
- Privacy & data rights
- Premium public website
- PWA
- Webhooks & integrations
- Developer APIs
- Rate limiting
- OpenAPI
- OAuth 2.0
- OAuth security hardening
- Connected applications
- OAuth consent management
- OAuth application lifecycle
- Secret rotation

### Current milestone

**Phase 58 — OAuth App Lifecycle & Secret Rotation**

---

## 💡 Engineering Principles

The project is guided by:

- Clean and maintainable code
- Security by design
- Least privilege
- Separation of concerns
- Provider abstraction
- Auditable operations
- API-first thinking
- Reusable components
- Internationalization
- Accessibility
- Responsive design
- Explicit infrastructure state
- Safe failure handling

---

## 👨‍💻 Portfolio / Engineering Focus

AshkanHost demonstrates practical experience across several areas of modern software engineering:

**Frontend Engineering**

React · Next.js · TypeScript · Responsive UI · Internationalization · PWA

**Backend Engineering**

REST APIs · Authentication · Authorization · PostgreSQL · Background Workers

**Security Engineering**

OAuth 2.0 · PKCE · Token Rotation · RBAC · API Security · Rate Limiting · Audit Logging

**Cloud & Infrastructure**

Hosting Automation · Monitoring · Incident Response · Backup & Recovery · Provider Integrations

**Developer Experience**

OpenAPI · API Keys · Webhooks · OAuth Applications · Developer Portal

**Product Engineering**

Billing · Support · Customer Experience · Analytics · SLA · Privacy

---

## 📌 Project Status

AshkanHost is an actively evolving portfolio and engineering project.

The architecture is intentionally developed in phases so that individual domains can be designed, implemented and validated independently while remaining part of a larger platform architecture.

---

## 📄 License

This repository is intended as a portfolio and engineering project.

License and usage terms can be added according to the final distribution strategy.

---

## ⭐ About

**AshkanHost** is an ambitious full-stack cloud platform project focused on combining:

> **Cloud Infrastructure + Customer Experience + Developer Platform + Security**

with a strong emphasis on modern web architecture and maintainable engineering practices.
