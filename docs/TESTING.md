# Quality Assurance & Testing

The system employs a multi-layered testing strategy to ensure reliability and correctness of the enrollment logic.

## 1. Unit & Integration Tests

The backend includes a comprehensive test suite using `pytest` and `httpx` (for async API testing).

### Core Test Inventory
- **`test_enrollment_service.py`**: Validates the low-level `enroll_student` function.
  - Tests atomic transaction rollback on failure.
  - Verifies capacity limits are strictly enforced under race-condition simulations.
- **`test_enrollment_use_cases.py`**: Tests complete API flows.
  - Success path: Student login -> Course browse -> Enrollment.
  - Failure path: Overlapping schedules between two courses.
- **`e2e_scenarios.py`**: Comprehensive scenarios covering multi-user interactions.

To run the tests:
```bash
cd backend
pytest
```

## 2. Manual Verification Guide

Follow these steps to manually verify the core "Golden Path" and edge cases.

### Step 1: Basic Enrollment
1.  **Login** as **Student A** (`student@example.com` / `password123`).
2.  **Browse** available courses.
3.  **Click "Enroll"** on "Intro to CS".
4.  **Verify**: The course appears in "My Enrollments" and the capacity count increments.

### Step 2: Schedule Conflict Prevention
1.  Attempt to **Enroll** in "Data Structures". (This overlaps with "Intro to CS" on Mon/Wed).
2.  **Expect**: A Toast notification or Alert showing `409 Conflict: SCHEDULE_CONFLICT`.
3.  **Verify**: Enrollment is blocked and does not appear in the database.

### Step 3: Capacity Limit Enforcement
1.  **Login** as **Alice Student**.
2.  Attempt to **Enroll** in "Advanced AI" (Max Capacity: 1).
3.  **Login** as **Bob Student**.
4.  Attempt to **Enroll** in "Advanced AI".
5.  **Expect**: Bob receives a `400 Bad Request: COURSE_FULL` error.

### Step 4: Administrative Impact
1.  **Login** as **Admin** (`admin@example.com` / `password123`).
2.  **Delete** the "Intro to CS" course.
3.  **Login** as **Student A**.
4.  **Verify**: "Intro to CS" is gone from both the course list and the student's personal enrollments (Cascading Delete test).
