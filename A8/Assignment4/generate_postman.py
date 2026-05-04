import json

collection = {
    "info": {
        "name": "Assignment 4 API Collection",
        "description": "Postman collection for testing the backend of Assignment 4",
        "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    "variable": [
        {"key": "baseUrl", "value": "http://localhost:5000/api", "type": "string"},
        {"key": "token", "value": "", "type": "string"}
    ],
    "item": []
}

def auth_header():
    return [{"key": "Authorization", "value": "Bearer {{token}}", "type": "text"}]

def add_request(folder_name, name, method, path, use_auth=True, body=None, body_type="raw", script=None):
    # Find or create folder
    folder = next((item for item in collection["item"] if item["name"] == folder_name), None)
    if not folder:
        folder = {"name": folder_name, "item": []}
        collection["item"].append(folder)
    
    req = {
        "name": name,
        "request": {
            "method": method,
            "header": auth_header() if use_auth else [],
            "url": {
                "raw": f"{{{{baseUrl}}}}/{path}",
                "host": ["{{baseUrl}}"],
                "path": path.split("/")
            }
        }
    }
    
    if body:
        if body_type == "raw":
            req["request"]["body"] = {
                "mode": "raw",
                "raw": json.dumps(body, indent=2),
                "options": {"raw": {"language": "json"}}
            }
        elif body_type == "formdata":
            req["request"]["body"] = {
                "mode": "formdata",
                "formdata": body
            }
            
    if script:
        req["event"] = [
            {
                "listen": "test",
                "script": {
                    "exec": script,
                    "type": "text/javascript"
                }
            }
        ]
            
    folder["item"].append(req)

# Auth
add_request("Auth", "Register", "POST", "auth/register", use_auth=False, body={"name": "{{name}}", "email": "{{email}}", "password": "{{password}}", "role": "{{role}}"})
add_request("Auth", "Login", "POST", "auth/login", use_auth=False, body={"email": "{{email}}", "password": "{{password}}"}, script=[
    "if (pm.response.code === 200) {",
    "    var data = pm.response.json();",
    "    if (data.token) {",
    "        pm.collectionVariables.set('token', data.token);",
    "    }",
    "}"
])
add_request("Auth", "Profile", "GET", "auth/profile")
add_request("Auth", "Get Users", "GET", "auth/users")
add_request("Auth", "Delete User", "DELETE", "auth/users/1")

# Courses
add_request("Courses", "Get All Courses", "GET", "courses")
add_request("Courses", "Add Course", "POST", "courses", body={"course_name": "Math 101", "instructor_id": 1})
add_request("Courses", "Update Course", "PUT", "courses/1", body={"course_name": "Advanced Math", "instructor_id": 1})
add_request("Courses", "Delete Course", "DELETE", "courses/1")

# Questions
question_formdata = [
    {"key": "course_id", "value": "1", "type": "text"},
    {"key": "question_text", "value": "What is 2+2?", "type": "text"},
    {"key": "difficulty_level", "value": "Easy", "type": "text"},
    {"key": "options", "value": '[{"text":"3","isCorrect":false},{"text":"4","isCorrect":true}]', "type": "text"},
    {"key": "status", "value": "approved", "type": "text"},
    {"key": "image", "type": "file"}
]
add_request("Questions", "Add Question", "POST", "questions", body=question_formdata, body_type="formdata")
add_request("Questions", "Approve/Reject Question", "PATCH", "questions/1/status", body={"status": "approved"})
add_request("Questions", "Get Questions by Course", "GET", "questions/course/1")
add_request("Questions", "Delete Question", "DELETE", "questions/1")

# Exams
add_request("Exams", "Get Published Exams", "GET", "exams/published")
add_request("Exams", "Create Exam", "POST", "exams", body={
    "course_id": 1, "title": "Midterm Exam", "total_marks": 100, "duration_minutes": 60,
    "start_time": "2026-10-01T10:00:00Z", "end_time": "2026-10-01T12:00:00Z", "exam_mode": "strict", "question_ids": [1, 2, 3]
})
add_request("Exams", "Get Exams by Course", "GET", "exams/course/1")
add_request("Exams", "Update Exam Status", "PATCH", "exams/1/status", body={"status": "published"})

# Student Exams
add_request("Student Exams", "Start Exam", "POST", "student-exams/start/1")
add_request("Student Exams", "Save Answer", "POST", "student-exams/save-answer", body={"attempt_id": 1, "question_id": 1, "selected_option_id": 1})
add_request("Student Exams", "Submit Exam", "POST", "student-exams/submit/1")
add_request("Student Exams", "Get My Attempts", "GET", "student-exams/my-attempts")
add_request("Student Exams", "Get Exam Results", "GET", "student-exams/exam/1/results")

# Dashboards
add_request("Dashboards", "Admin Dashboard Stats", "GET", "dashboards/admin")
add_request("Dashboards", "Teacher Dashboard Stats", "GET", "dashboards/teacher")

# Reports
add_request("Reports", "Generate Report", "POST", "reports/generate", body={
    "table": "users", "columns": ["id", "name", "email", "role"], "filters": [{"column": "role", "operator": "=", "value": "Student"}]
})

with open("d:\\ADS Lab\\Assignment4\\Assignment4_Postman_Collection.json", "w") as f:
    json.dump(collection, f, indent=2)

print("Collection generated at d:\\ADS Lab\\Assignment4\\Assignment4_Postman_Collection.json")
