import httpx
import asyncio
import sys

# Color codes for terminal output
GREEN = "\033[92m"
RED = "\033[91m"
RESET = "\033[0m"
BOLD = "\033[1m"

BASE_URL = "http://localhost:8000"

async def run_test(name, coro):
    print(f"\n{BOLD}Running Scenario: {name}{RESET}")
    try:
        await coro
        print(f"{GREEN}✔ PASS{RESET}")
        return True
    except AssertionError as e:
        print(f"{RED}✘ FAIL: {e}{RESET}")
        return False
    except Exception as e:
        print(f"{RED}✘ ERROR: {e}{RESET}")
        return False

async def get_token(client, email, password):
    resp = await client.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
    if resp.status_code != 200:
        raise Exception(f"Login failed for {email}: {resp.text}")
    return resp.json()["access_token"]

# ===== NEW TESTS FOR ROLE-BASED FEATURES =====

async def scenario_auth_me():
    """Test GET /auth/me endpoint"""
    async with httpx.AsyncClient() as client:
        # Test with student
        token = await get_token(client, "student@example.com", "password123")
        resp = await client.get(f"{BASE_URL}/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert resp.status_code == 200
        data = resp.json()
        assert data["role"] == "STUDENT"
        assert "id" in data and "name" in data and "email" in data
        print(f"  Student info: {data['name']} ({data['role']})")

async def scenario_professor_view_enrollments():
    """Test professor viewing enrolled students"""
    async with httpx.AsyncClient() as client:
        # Login as professor
        token = await get_token(client, "prof.smith@example.com", "password123")
        
        # Get courses
        courses_resp = await client.get(f"{BASE_URL}/courses", headers={"Authorization": f"Bearer {token}"})
        courses = courses_resp.json()
        
        # Find a course taught by this professor
        prof_course = next((c for c in courses if c["name"] == "Intro to CS"), None)
        assert prof_course, "Professor course not found"
        
        # Enroll a student first
        student_token = await get_token(client, "student@example.com", "password123")
        await client.post(
            f"{BASE_URL}/enrollments",
            json={"course_id": prof_course["id"]},
            headers={"Authorization": f"Bearer {student_token}"}
        )
        
        # Professor views enrollments
        resp = await client.get(
            f"{BASE_URL}/courses/{prof_course['id']}/enrollments",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert resp.status_code == 200
        enrollments = resp.json()
        assert len(enrollments) > 0
        print(f"  Found {len(enrollments)} enrolled student(s)")

async def scenario_admin_get_users():
    """Test admin viewing all users"""
    async with httpx.AsyncClient() as client:
        token = await get_token(client, "admin@example.com", "password123")
        
        resp = await client.get(f"{BASE_URL}/admin/users", headers={"Authorization": f"Bearer {token}"})
        assert resp.status_code == 200
        users = resp.json()
        assert len(users) >= 6  # We have at least 6 seed users
        print(f"  Total users: {len(users)}")

async def scenario_admin_get_courses():
    """Test admin viewing all courses"""
    async with httpx.AsyncClient() as client:
        token = await get_token(client, "admin@example.com", "password123")
        
        resp = await client.get(f"{BASE_URL}/admin/courses", headers={"Authorization": f"Bearer {token}"})
        assert resp.status_code == 200
        courses = resp.json()
        assert len(courses) >= 4  # We have 4 seed courses
        print(f"  Total courses: {len(courses)}")

async def scenario_admin_delete_enrollment():
    """Test admin deleting any enrollment"""
    async with httpx.AsyncClient() as client:
        # Student enrolls
        student_token = await get_token(client, "alice@example.com", "password123")
        courses = (await client.get(f"{BASE_URL}/courses", headers={"Authorization": f"Bearer {student_token}"})).json()
        course = courses[0]
        
        await client.post(
            f"{BASE_URL}/enrollments",
            json={"course_id": course["id"]},
            headers={"Authorization": f"Bearer {student_token}"}
        )
        
        # Get enrollment ID
        enrollments = (await client.get(
            f"{BASE_URL}/enrollments/me",
            headers={"Authorization": f"Bearer {student_token}"}
        )).json()
        enrollment = next(e for e in enrollments if e["course_id"] == course["id"])
        
        # Admin deletes it
        admin_token = await get_token(client, "admin@example.com", "password123")
        resp = await client.delete(
            f"{BASE_URL}/admin/enrollments/{enrollment['id']}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert resp.status_code == 200
        print(f"  Admin deleted enrollment {enrollment['id']}")

async def scenario_role_based_access():
    """Test that students cannot access professor/admin endpoints"""
    async with httpx.AsyncClient() as client:
        student_token = await get_token(client, "student@example.com", "password123")
        
        # Student tries to access admin users
        resp = await client.get(
            f"{BASE_URL}/admin/users",
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert resp.status_code == 403
        
        # Student tries to view course enrollments (not their course)
        resp = await client.get(
            f"{BASE_URL}/courses/1/enrollments",
            headers={"Authorization": f"Bearer {student_token}"}
        )
        assert resp.status_code == 403
        print("  Access control working correctly")

# ===== ORIGINAL TESTS =====

async def scenario_happy_path_enrollment():
    async with httpx.AsyncClient() as client:
        token = await get_token(client, "student@example.com", "password123")
        headers = {"Authorization": f"Bearer {token}"}

        resp = await client.get(f"{BASE_URL}/courses", headers=headers)
        assert resp.status_code == 200
        courses = resp.json()
        target_course = next((c for c in courses if "Intro to CS" in c["name"]), None)
        assert target_course, "Intro to CS course not found"
        
        enroll_resp = await client.post(f"{BASE_URL}/enrollments", json={"course_id": target_course["id"]}, headers=headers)
        
        if enroll_resp.status_code == 409 and "ALREADY_ENROLLED" in enroll_resp.text:
             print("  (User was already enrolled, skipping enroll step)")
        else:
             assert enroll_resp.status_code == 200, f"Enrollment failed: {enroll_resp.text}"

        resp = await client.get(f"{BASE_URL}/courses", headers=headers)
        updated_course = next((c for c in resp.json() if c["id"] == target_course["id"]), None)
        print(f"  Current enrollment: {updated_course['enrollment_count']}/{updated_course['max_capacity']}")
        assert updated_course['enrollment_count'] > 0

async def scenario_schedule_conflict():
    async with httpx.AsyncClient() as client:
        token = await get_token(client, "student@example.com", "password123")
        headers = {"Authorization": f"Bearer {token}"}
        
        courses = (await client.get(f"{BASE_URL}/courses", headers=headers)).json()
        intro_cs = next(c for c in courses if "Intro to CS" in c["name"])
        try:
             await client.post(f"{BASE_URL}/enrollments", json={"course_id": intro_cs["id"]}, headers=headers)
        except: pass

        conflict_course = next((c for c in courses if "Data Structures" in c["name"]), None)
        if not conflict_course:
            print("  (Skipping: no conflicting course found)")
            return
        
        resp = await client.post(f"{BASE_URL}/enrollments", json={"course_id": conflict_course["id"]}, headers=headers)
        
        assert resp.status_code == 409, f"Expected 409, got {resp.status_code}"
        assert "SCHEDULE_CONFLICT" in resp.text, f"Expected SCHEDULE_CONFLICT, got {resp.text}"

async def scenario_capacity_check():
    async with httpx.AsyncClient() as client:
        token_alice = await get_token(client, "alice@example.com", "password123")
        headers_alice = {"Authorization": f"Bearer {token_alice}"}
        
        courses = (await client.get(f"{BASE_URL}/courses", headers=headers_alice)).json()
        low_cap_course = next((c for c in courses if c["max_capacity"] == 1), None)
        
        if not low_cap_course:
            print("  (Skipping: no low capacity course found)")
            return
        
        await client.post(f"{BASE_URL}/enrollments", json={"course_id": low_cap_course["id"]}, headers=headers_alice)
        
        token_bob = await get_token(client, "bob@example.com", "password123")
        headers_bob = {"Authorization": f"Bearer {token_bob}"}
        
        resp = await client.post(f"{BASE_URL}/enrollments", json={"course_id": low_cap_course["id"]}, headers=headers_bob)
        
        assert resp.status_code == 400, f"Expected 400 (Full), got {resp.status_code}"
        assert "COURSE_FULL" in resp.text, f"Expected COURSE_FULL, got {resp.text}"

async def scenario_drop_course():
    async with httpx.AsyncClient() as client:
        token = await get_token(client, "student@example.com", "password123")
        headers = {"Authorization": f"Bearer {token}"}
        
        courses = (await client.get(f"{BASE_URL}/courses", headers=headers)).json()
        target = next(c for c in courses if "Intro to CS" in c["name"])
        
        resp = await client.post(f"{BASE_URL}/enrollments", json={"course_id": target["id"]}, headers=headers)
        if resp.status_code != 200 and resp.status_code != 409:
             print(f"  Enroll failed: {resp.status_code} {resp.text}")
        
        resp = await client.get(f"{BASE_URL}/enrollments/me", headers=headers)
        my_enrollments = resp.json()
        
        enrollment = next((e for e in my_enrollments if e["course_id"] == target["id"]), None)
        assert enrollment, f"Enrollment not found. My Enrollments: {my_enrollments}"
        
        print(f"  Dropping enrollment ID: {enrollment['id']}")
        resp = await client.delete(f"{BASE_URL}/enrollments/{enrollment['id']}", headers=headers)
        assert resp.status_code == 204, f"Drop failed: {resp.text}"
        
        my_enrollments = (await client.get(f"{BASE_URL}/enrollments/me", headers=headers)).json()
        enrollment = next((e for e in my_enrollments if e["course_id"] == target["id"]), None)
        assert enrollment is None, "Enrollment still exists after drop"

async def scenario_prof_create_course():
    async with httpx.AsyncClient() as client:
        token = await get_token(client, "prof.smith@example.com", "password123")
        headers = {"Authorization": f"Bearer {token}"}
        
        new_course = {
            "name": "Quantum Computing 101",
            "professor_id": 0,
            "start_time": "14:00:00",
            "end_time": "15:30:00",
            "days": "Fri",
            "max_capacity": 10
        }
        
        resp = await client.post(f"{BASE_URL}/courses", json=new_course, headers=headers)
        assert resp.status_code == 201, f"Create course failed: {resp.text}"
        data = resp.json()
        assert data["name"] == "Quantum Computing 101"
        
        courses = (await client.get(f"{BASE_URL}/courses", headers=headers)).json()
        found = any(c["name"] == "Quantum Computing 101" for c in courses)
        assert found, "New course not found in list"

async def main():
    print(f"{BOLD}Starting E2E Scenarios against {BASE_URL}{RESET}")
    
    results = []
    
    # New role-based tests
    results.append(await run_test("1. Auth Me Endpoint", scenario_auth_me()))
    results.append(await run_test("2. Professor View Enrollments", scenario_professor_view_enrollments()))
    results.append(await run_test("3. Admin Get Users", scenario_admin_get_users()))
    results.append(await run_test("4. Admin Get Courses", scenario_admin_get_courses()))
    results.append(await run_test("5. Admin Delete Enrollment", scenario_admin_delete_enrollment()))
    results.append(await run_test("6. Role-Based Access Control", scenario_role_based_access()))
    
    # Original tests
    results.append(await run_test("7. Happy Path Enrollment", scenario_happy_path_enrollment()))
    results.append(await run_test("8. Schedule Conflict", scenario_schedule_conflict()))
    results.append(await run_test("9. Capacity Check", scenario_capacity_check()))
    results.append(await run_test("10. Drop Course", scenario_drop_course()))
    results.append(await run_test("11. Professor Add Course", scenario_prof_create_course()))
    
    if all(results):
        print(f"\n{BOLD}{GREEN}ALL SCENARIOS PASSED 🚀{RESET}")
    else:
        print(f"\n{BOLD}{RED}SOME SCENARIOS FAILED 💥{RESET}")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())
