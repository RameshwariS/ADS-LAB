import docx
from docx.shared import Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

def create_report():
    doc = docx.Document()
    
    # Title
    title = doc.add_heading('University MIS Portal & MCQ Examination System', 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    doc.add_paragraph('Project Implementation Report').alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_paragraph() # Spacer

    # 1. Project Overview
    doc.add_heading('1. Project Overview', level=1)
    doc.add_paragraph(
        "This project involved the development of a comprehensive University Student Management Information System (MIS) "
        "and an integrated Online MCQ Examination System. The system follows the standard University Schema (Korth) "
        "and provides role-based access for Administrators, Instructors, TAs, and Students."
    )

    # 2. Project Requirements & User Prompts
    doc.add_heading('2. Project Requirements & User Prompts', level=1)
    prompts = [
        "Initial Project Kickoff: Build a complete web-enabled Student Management Information System (MIS) Portal using Angular 19, Node.js, Express, and PostgreSQL, adhering to the University Schema from Korth.",
        "Functional Requirements: Implement role-based user management with JWT authentication, CRUD operations for all entities, a generic report generator, and dashboards for Admin, Faculty, and Student roles.",
        "Permission Enhancements: Add a grade entry feature for instructors to differentiate their permissions from students, allowing them to edit grades while students can only view them.",
        "MCQ Exam System: Build an integrated Online MCQ Examination System with question bank management, dynamic exam creation, auto-save engines, and teacher insights for student scores.",
        "Management Features: Enable administrators to fully manage users (list, create, delete) and allow teachers to view detailed scores of students who have taken their exams."
    ]
    for prompt in prompts:
        doc.add_paragraph(prompt, style='List Bullet')

    # 3. Architecture & Tech Stack
    doc.add_heading('3. Architecture & Tech Stack', level=1)
    tech_stack = [
        "Frontend: Angular 19 (Standalone Components)",
        "Backend: Node.js, Express.js",
        "Database: PostgreSQL",
        "Authentication: JWT (JSON Web Tokens) with bcrypt hashing",
        "Styling: Vanilla CSS (Custom Utility-based system), No Tailwind CSS",
        "Other Tools: Multer (File uploads), KaTeX (Mathematical expressions)"
    ]
    for item in tech_stack:
        doc.add_paragraph(item, style='List Bullet')

    # 3. Implementation Phases
    doc.add_heading('3. Implementation Phases', level=1)
    
    # Phase 1
    doc.add_heading('Phase 1: Foundation & Database Setup', level=2)
    doc.add_paragraph(
        "Schema Implementation: Created a highly normalized PostgreSQL database with tables for classroom, department, "
        "course, instructor, section, teaches, student, takes, advisor, time_slot, and prereq."
    , style='List Bullet')
    doc.add_paragraph(
        "Backend Skeleton: Established an MVC architecture with separate routes for authentication and API endpoints."
    , style='List Bullet')

    # Phase 2
    doc.add_heading('Phase 2: Core MIS Portal Features', level=2)
    doc.add_paragraph(
        "Generic Entity Manager: Developed a dynamic CRUD component in Angular that handles data management for all university entities."
    , style='List Bullet')
    doc.add_paragraph(
        "Reporting System: Implemented a generic report generator allowing users to select columns from any table and export data."
    , style='List Bullet')
    doc.add_paragraph(
        "Role-Based Dashboards: Implemented specialized views for Admin, Instructor, and Student roles."
    , style='List Bullet')

    # Phase 3
    doc.add_heading('Phase 3: Permission Enhancements & Grade Entry', level=2)
    doc.add_paragraph(
        "Instructor Empowerment: Added specialized endpoints allowing instructors to view student lists for their sections and enter/update grades."
    , style='List Bullet')
    doc.add_paragraph(
        "Access Control: Reinforced RBAC middleware to prevent unauthorized data manipulation."
    , style='List Bullet')

    # Phase 4
    doc.add_heading('Phase 4: Online MCQ Examination System', level=2)
    doc.add_paragraph(
        "Question Bank: Implemented a rich-text question bank with support for images and LaTeX math equations."
    , style='List Bullet')
    doc.add_paragraph(
        "Exam Engine: Developed a real-time engine with countdown timers, auto-save, and fraud prevention."
    , style='List Bullet')
    doc.add_paragraph(
        "Teacher Insights: Advanced dashboard for teachers to see detailed student scores per exam."
    , style='List Bullet')
    doc.add_paragraph(
        "User Management: Comprehensive Admin panel for managing all user roles."
    , style='List Bullet')

    # 4. Verification & Results
    doc.add_heading('4. Verification & Results', level=1)
    results = [
        "Authentication: Verified secure login and token-based session management.",
        "Data Integrity: Ensured all SQL queries use parameterized inputs to prevent injection.",
        "UI/UX: Implemented a modern, responsive interface using Vanilla CSS.",
        "Seeding: Initialized the database with 50+ sample records."
    ]
    for result in results:
        doc.add_paragraph(result, style='List Bullet')

    # 5. Conclusion
    doc.add_heading('5. Conclusion', level=1)
    doc.add_paragraph(
        "The system is now fully functional, providing a professional and robust solution for both academic administration and online examinations."
    )

    # Save the document
    output_path = 'Project_Implementation_Report_v2.docx'
    doc.save(output_path)
    print(f"Document saved as {output_path}")

if __name__ == "__main__":
    create_report()
