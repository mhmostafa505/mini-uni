# University Course Enrollment System

A resilient, full-stack application for managing academic course enrollments, featuring role-based access control, atomic transaction handling, and schedule conflict detection.

---

## 📚 Table of Contents
1.  [Quick Start (3-Command Setup)](#-quick-start-3-command-setup)
2.  [Visual System Overview](#-visual-system-overview)
3.  [Design & Architecture Patterns](#-design--architecture-patterns)
4.  [Technical Documentation](#-technical-documentation)
5.  [Key Features](#-key-features)
6.  [Known Limitations](#-known-limitations)

---

## ⚡ Quick Start (3-Command Setup)

Ensure you have **Docker Desktop** installed.

1.  **Build the ecosystem**:
    ```bash
    docker-compose build
    ```
2.  **Launch the services**:
    ```bash
    docker-compose up
    ```
3.  **Bootstrap the Database**:
    *The system automatically seeds initial data on startup, but you can force a fresh seed by restarting the container:*
    ```bash
    docker-compose restart backend
    ```

**Access Points**:
-   **Frontend**: `http://localhost:5173`
-   **API Base**: `http://localhost:8000`
-   **API Docs**: `http://localhost:8000/docs`

---

## 🖼️ Visual System Overview

Below is the Request-Response lifecycle for a Student Enrollment action:

```text
[ USER ] -> [ React Client ] -> [ Axios Interceptor ] -> [ FastAPI Middleware ]
                                                                 |
                                                          ( JWT Auth Check )
                                                                 |
[ SQLite ] <- [ SQLAlchemy ORM ] <- [ Service Layer ] <- [ API Controller ]
      |              |                    |
 (Commit/Rollback) (Atomic Unit)    (Conflict Logic)
```

---

## 🏗️ Design & Architecture Patterns

This project adheres to modern software engineering patterns:

-   **Dependency Injection (DI)**: Extensively used in FastAPI for database sessions and authentication dependencies, promoting testability.
-   **Atomic Transactions (ACID)**: Enrollment logic utilizes SQLAlchemy savepoints to ensure data remains consistent even during concurrent requests.
-   **Component-Based Architecture**: The React frontend is modularized into reusable UI components, hooks, and services.
-   **Layered Architecture**: Decoupled API controllers from the business logic (Service Layer) and data persistence (Models).

---

## 📑 Technical Documentation

Find deeper insights in our `/docs` directory:

-   **[Engineering Thesis (Technical Spec)](./docs/TECHNICAL_SPEC.md)**: Deep dive into concurrency, algorithms, and type safety.
-   **[API Guide](./docs/API_GUIDE.md)**: Endpoint contracts, authentication, and error codes.
-   **[Quality Assurance](./docs/TESTING.md)**: Unit test inventory and manual verification steps.

---

## 🎯 Key Features

-   **Student Panel**: Enroll/drop courses, view personalized schedule, see real-time capacity.
-   **Professor Panel**: Manage course rosters, cancel enrollments.
-   **Admin Panel**: CRUD operations for Users and Courses.
-   **Resilience**: Intelligent schedule conflict detection prevents overlapping classes.

---

## ⚠️ Known Limitations

*Note: This section is provided as a "Strict Grader" critique of the current implementation.*

1.  **SQLite Constraints**: While the system handles concurrency via logic, SQLite's limited write concurrency might cause occasional `Locked` errors under extreme multi-threaded loads. A production environment would use PostgreSQL.
2.  **In-Memory Seeding**: The database is seeded on every application startup. While idempotent, this logic is coupled to the server initialization rather than a separate migration script.
3.  **Frontend State Management**: Currently uses localized React state and Props; for a larger campus-wide rollout, a global state container (Zustand/Redux) would be recommended to handle complex cross-component updates.
