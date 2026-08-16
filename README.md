# RoyalSuite - Restaurant Ordering System

A fully functional, end-to-end software solution developed for the University of Ghana, CPEN 208 Software Engineering coursework. This system features a React-based single-page frontend, a secure Java Spring Boot REST API, and a PostgreSQL database.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: Already installed on this system (v26.3.0).
- **PostgreSQL**: Already installed and running as a service on port `5432` with user `postgres` (no password).
- **Java (JDK 17)**: Pre-extracted and configured in `tools/jdk-17.0.20+8`.

### 2. Run the Backend (Spring Boot)
Open a terminal in the `backend` folder and run:
```powershell
$env:JAVA_HOME = "../tools/jdk-17.0.20+8"
.\mvnw.cmd spring-boot:run
```
The REST API will boot up on `http://localhost:8080` and automatically create the tables and seed default categories, menu items, and default user accounts.

### 3. Run the Frontend (React + Vite)
Open a separate terminal in the `frontend` folder and run:
```powershell
npm run dev
```
The responsive user interface will start on `http://localhost:5173`. Open this URL in your web browser.

---

## 🔑 Demo & Grading Credentials

For quick evaluation and presentation, the database has been seeded with three default accounts representing distinct roles:

| Role | Username | Password |
|---|---|---|
| **System Administrator** | `admin` | `adminpassword` |
| **Kitchen Staff** | `staff` | `staffpassword` |
| **Customer** | `customer` | `customerpassword` |

*Note: You can also register new accounts directly through the Register UI with any chosen role for testing purposes.*

---

## 🛠️ Project Structure

- **`backend/`**: Java Spring Boot application (REST controllers, JPA repositories, Spring Security + JWT, custom configuration).
- **`frontend/`**: React application built with Vite and designed using a custom CSS system (no Tailwind, styled using custom index.css layout definitions).
- **`tools/`**: Local portable OpenJDK 17 installation.
- **`schema.sql` / `data.sql`**: Database initialization scripts located under `backend/src/main/resources/`.
- **`royalsuite_backup.sql`**: Initial SQL export of the database.
- **`backup_db.bat`**: Double-click this batch script in Windows Explorer to export the database to `royalsuite_backup.sql` at any time.

---

## 📈 Key Walkthrough Features

1. **Authentication**: Form validated sign-up/login with JWT authorization.
2. **Customer Menu**: Browse grid items, search dishes, filter categories, manage dynamic cart drawers, and check out with card details and dine-in table selections.
3. **Customer Tracker**: Live/polling updates of active orders progressing through cooking statuses.
4. **Kitchen Staff Panel**: Kanban-style interactive dashboard (`Pending` -> `Preparing` -> `Ready` -> `Completed`) to manage the kitchen workflow.
5. **Admin Menu CRUD**: Add, Edit, Delete dishes, toggle availability (marks items as sold out dynamically on the customer menu).
6. **Admin Analytics Dashboard**: High-level sales reports, revenue statements, and category sales charts.
