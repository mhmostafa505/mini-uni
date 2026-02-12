# API Guide & Contract

This guide documents the communication protocol between the client (React) and the server (FastAPI).

## 1. Authentication

The system uses **JWT (JSON Web Tokens)** for secure authentication. 

-   **Header**: `Authorization: Bearer <your_jwt_token>`
-   **Security**: Tokens are signed using `HS256` with a rotating secret key. They contain the `sub` (user ID) of the authenticated user.
-   **Middleware**: The FastAPI `get_current_user` dependency automatically parses the header, decodes the token, and verifies user existence before allowing access to protected routes.

## 2. Error State Catalog

To facilitate robust frontend error handling, the API returns high-level error codes along with descriptive messages.

| Error Code | HTTP Status | Description |
| :--- | :--- | :--- |
| `COURSE_FULL` | 400 | The course has reached its `max_capacity`. |
| `ALREADY_ENROLLED` | 409 | Student is already in the course. |
| `SCHEDULE_CONFLICT` | 409 | Course overlaps with another enrolled course. |
| `COURSE_NOT_FOUND` | 404 | The requested course ID does not exist. |
| `NOT_STUDENT` | 403 | Attempting to enroll with a non-student role. |

## 3. Payload Examples

### Enrollment Request
**Endpoint**: `POST /enrollments`
**Header**: `Authorization: Bearer <token>`
```json
{
  "course_id": 101
}
```

### Successful Enrollment Response
**Status**: `201 Created`
```json
{
  "id": 5,
  "student_id": 12,
  "course_id": 101,
  "enrolled_at": "2024-05-20T14:30:00Z",
  "grade": null
}
```

### Conflict Response (Schedule)
**Status**: `409 Conflict`
```json
{
  "detail": {
    "error": "SCHEDULE_CONFLICT",
    "message": "Course conflicts with existing enrollment in 'Data Structures'."
  }
}
```
