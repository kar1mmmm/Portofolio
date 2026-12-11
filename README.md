<div align="center">

# Portfolio Website & Custom JS CMS — Abdul Karim Algazali


<p>
  <a href="https://skillicons.dev">
    <img src="https://skillicons.dev/icons?i=html,css,js,react,bootstrap,vite,nodejs,express,prisma,mysql" alt="Tech Stack Icons" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19.1-61DAFB?style=for-the-badge&logo=react&logoColor=000000" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-6.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white" alt="Bootstrap 5" />
  <img src="https://img.shields.io/badge/Node.js-ESM-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-5.1-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/Prisma-6.19-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma ORM" />
  <img src="https://img.shields.io/badge/MySQL-MariaDB-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL / MariaDB" />
  <img src="https://img.shields.io/badge/Zod-4.6-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" />
</p>

</div>

---

## Project Overview

A responsive portfolio website and Custom JS CMS built with **Bootstrap 5** (`react-bootstrap` + `bootstrap-icons`) on a **Vite Multi-Page + React** architecture, connected to a **Node.js, Express 5, Prisma ORM, and MySQL/MariaDB** REST API backend.

The UI supports **Light & Dark Mode** (`data-bs-theme`) powered by CSS Custom Properties in `frontend/css/custom.css` along with smooth micro-interactions using `motion`. If the backend is not yet running, public pages continue to work using local fallback data (`frontend/src/data/fallbackProjects.js`) accompanied by an in-UI notification.

---

## Tech Stack

### Frontend
| Technology | Version / Role |
|---|---|
| ![React](https://img.shields.io/badge/React-19.1-61DAFB?style=flat-square&logo=react&logoColor=000000) | Component-based UI library (Multi-Page Entry Points) |
| ![Vite](https://img.shields.io/badge/Vite-6.3-646CFF?style=flat-square&logo=vite&logoColor=white) | Multi-page bundler (`index`, `about`, `portofolio`, `kontak`, `admin`) |
| ![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=flat-square&logo=bootstrap&logoColor=white) | Grid system (`Container/Row/Col`), utilities, & components via `react-bootstrap` (`2.10`) |
| ![Bootstrap Icons](https://img.shields.io/badge/Bootstrap_Icons-1.11-7952B3?style=flat-square&logo=bootstrap&logoColor=white) | Consistent SVG icon set across all pages |
| ![Motion](https://img.shields.io/badge/Motion-15.0-FFF312?style=flat-square&logo=framer&logoColor=000000) | Micro-interactions & transitions with `prefers-reduced-motion` support |
| ![CSS3](https://img.shields.io/badge/CSS_Variables-Custom_Tokens-1572B6?style=flat-square&logo=css3&logoColor=white) | Light/Dark theme customization (`frontend/css/custom.css`) |

### Backend, Database & Security
| Technology | Version / Role |
|---|---|
| ![Node.js](https://img.shields.io/badge/Node.js-ES_Modules-339933?style=flat-square&logo=nodedotjs&logoColor=white) | REST API server runtime & test runner (`node --test`) |
| ![Express](https://img.shields.io/badge/Express-5.1-000000?style=flat-square&logo=express&logoColor=white) | Modular HTTP framework (routes, controllers, services, global error handler) |
| ![Prisma](https://img.shields.io/badge/Prisma_ORM-6.19-2D3748?style=flat-square&logo=prisma&logoColor=white) | Schema, migrations, seeding, and parameterized queries |
| ![MySQL](https://img.shields.io/badge/MySQL-MariaDB-4479A1?style=flat-square&logo=mysql&logoColor=white) | Storage for projects, categories, CMS content, admins, & contact messages |
| ![Zod](https://img.shields.io/badge/Zod-4.6-3E67B1?style=flat-square&logo=zod&logoColor=white) | Strict `.strict()` validation for `body`, `query`, `params`, and env |
| ![Helmet](https://img.shields.io/badge/Helmet-8.1-000000?style=flat-square&logo=helmet&logoColor=white) | HTTP security headers, `cors` allowlist, `express-rate-limit`, `HttpOnly` cookies + CSRF |
| ![Supertest](https://img.shields.io/badge/Supertest-7.1-222222?style=flat-square&logo=testinglibrary&logoColor=white) | Automated testing for public endpoints, security, & CMS |

---

## Pages & Directory Structure

```text
FinalPorto/
├── README.txt                     # Project summary & instructions (submission requirement)
├── README.md                      # Main repository documentation
├── frontend/
│   ├── index.html                 # Home Page (fixed-top Navbar, Hero, Focus Grid, Carousel, Footer)
│   ├── about.html                 # About Page (Breadcrumb, Profile & Vision/Mission, Accordion Timeline, Skills Progress + Tooltip)
│   ├── portofolio.html            # Portfolio Page (Breadcrumb, Category Filter Tabs, 17-Project Grid, Detail Modal, Toast)
│   ├── kontak.html                # Contact Page (Breadcrumb, Real-time Validated Form, Alert, Toast, Contact Info & Google Maps)
│   ├── admin.html                 # Custom JS CMS Dashboard (Projects, Categories, Profile/Focus, Timeline, Skills, Inbox)
│   ├── css/custom.css             # Bootstrap overrides & Light/Dark mode tokens
│   ├── public/images/             # Image assets (favicon, profile, & project covers)
│   └── src/                       # Entry points, React components, pages, API client, & fallback data
└── backend/
    ├── prisma/                    # schema.prisma, migrations, & seed.js
    ├── scripts/                   # Admin account creation script (create-admin.js)
    ├── src/                       # config, middleware, schemas, routes, controllers, services, utils
    └── tests/                     # API & CMS tests (api.test.js, cms.test.js)
```

---

## Running Locally

### 1. Backend (Express + Prisma + MySQL)

1. Ensure your local MySQL/MariaDB server is running and create the database:
   ```sql
   CREATE DATABASE finalporto_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Navigate to the `backend` folder and set up the environment file:
   ```bash
   cd backend
   copy .env.example .env
   ```
   Adjust `DATABASE_URL` and set `JWT_SECRET` (minimum 32 characters) in `backend/.env`.
3. Install dependencies, run migrations, seed initial data, create a CMS admin account, then start the server:
   ```bash
   npm install
   npx prisma migrate deploy
   npm run seed
   npm run create-admin
   npm start
   ```
   The server runs at `http://localhost:4000` (verify via `GET /api/health`).
4. Run automated tests:
   ```bash
   npm test
   ```

### 2. Frontend (Vite Multi-Page + React + Bootstrap 5)

1. Navigate to the `frontend` folder and set up the environment file:
   ```bash
   cd frontend
   copy .env.example .env
   ```
2. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```
3. Open in your browser:
   - Main website: `http://localhost:5173`
   - CMS Admin Dashboard: `http://localhost:5173/admin.html`
4. Production build & preview:
   ```bash
   npm run build
   npm run preview
   ```
