# Technical Specification

This document provides a deep dive into the engineering principles, architectural decisions, and algorithmic logic underlying the University Course Enrollment System. It is designed to demonstrate academic rigor and professional software engineering standards.

## 1. Data Integrity & Concurrency

When thousands of students attempt to enroll in high-demand courses simultaneously, race conditions can lead to "Over-Capacity" (enrolling more students than allowed) or "Double Enrollment."

### Atomic Transitions
The system utilizes **SQLAlchemy's `AsyncSession`** and **Savepoints** (`db.begin_nested()`) to ensure that enrollment operations are atomic. 

- **The Flow**:
    1.  Start a nested transaction.
    2.  Check if the course exists.
    3.  Calculate the current enrollment count using `SELECT COUNT(...)`.
    4.  Verify capacity against the `max_capacity` constraint.
    5.  Check for duplicate enrollments and schedule conflicts.
    6.  Insert the enrollment record.
    7.  Commit the transaction.

By wrapping these checks in a single transaction block, we prevent partial failures or inconsistent states. Even if two requests arrive at the same millisecond, the database's isolation levels ensure that the capacity check reflects the most recent state before the next insertion.

## 2. Algorithmic Logic: Schedule Conflict Detection

A core requirement is preventing students from enrolling in overlapping classes. This is handled by a two-stage intersection algorithm.

### Stage 1: Day Overlap
Courses are stored with a `days` string (e.g., `"Mon,Wed"`). We convert these into sets and perform a set intersection:
```python
def _days_overlap(days_a: str, days_b: str) -> bool:
    set_a = {d.strip() for d in days_a.split(",")}
    set_b = {d.strip() for d in days_b.split(",")}
    return bool(set_a & set_b)
```

### Stage 2: Time Range Intersection
If days overlap, we apply the standard time-range overlap formula:
**`(StartA < EndB) and (EndA > StartB)`**

If this condition is true, an overlap exists. This logic is implemented in the `_times_overlap` utility within the `enrollment_service.py`.

## 3. Type Safety & Validation

We maintain a rigorous contract between the frontend and backend to minimize runtime errors.

-   **Backend (Pydantic)**: Every API request and response is strictly validated using Pydantic schemas. This ensures that incoming data (like `course_id`) is of the correct type and format before it ever reaches the service layer.
-   **Frontend (TypeScript)**: The React frontend uses TypeScript interfaces (see `frontend/src/types/api.ts`) that mirror the backend schemas. This provides end-to-end type safety, catching bugs during development rather than in production.

## 4. Relational Mapping

The system uses a **Many-to-Many** relationship between `Students` (a subset of `Users`) and `Courses`. This is implemented via the `Enrollment` association table.

-   **Enrollment Table**: Acts as the bridge, containing `student_id` and `course_id` as foreign keys.
-   **Cascading Deletes**: If a course is deleted by an admin, the system uses `cascade="all, delete-orphan"` to automatically clean up all associated enrollments, maintaining referential integrity without manual cleanup scripts.
