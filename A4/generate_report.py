import os
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

def create_report():
    doc = Document()

    # Title
    title = doc.add_heading('Project Report - Assignment 4', 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER

    doc.add_heading('Online MCQ Examination System', level=1)
    doc.add_paragraph('This report summarizes the development process, architecture, and features of the Online MCQ Examination System built for Assignment 4.')

    # 1. Original Project Prompts & Requirements
    doc.add_heading('1. Original Project Prompts & Requirements', level=2)
    doc.add_paragraph('The development followed the specific requirements outlined in the initial project prompts:')
    
    prompt_text = (
        "Design and implement web-based application for managing online multiple choice (MCQ) exam. "
        "The system should support distributed contribution of questions by teaching assistants, "
        "editing of the questions by whoever is in charge of the course and creation of tests from the available set of questions. "
        "It should be able to administer the tests online, either at a fixed time for all students or at any time "
        "but with a time limit from start to finish and give students feedback on their scores at the end of the allotted time."
    )
    
    doc.add_paragraph(prompt_text, style='Quote')
    
    doc.add_paragraph('Core Requirements Specified:')
    requirements_list = [
        'User management at different levels (Teachers / students)',
        'Question Bank Entry form with provision of accepting images / mathematical expressions',
        'Generic report generation: Ability to display/list any data from the system.',
        'Dashboard containing student appearance counts and status indicators (ongoing, terminated, completed).'
    ]
    for req in requirements_list:
        doc.add_paragraph(req, style='List Bullet')

    # 2. Technology Stack
    doc.add_heading('2. Technology Stack', level=2)
    tech_stack = [
        ('Frontend', 'Angular 19 (Modern Components, Role-based Routing)'),
        ('Backend', 'Node.js, Express (RESTful APIs, JWT Authentication)'),
        ('Database', 'PostgreSQL (Relational Schema, Constraints, Indexes)'),
        ('Styling', 'Vanilla CSS / Component-based Styling'),
        ('Authentication', 'JWT (JSON Web Tokens) and bcrypt for password hashing')
    ]
    
    table = doc.add_table(rows=1, cols=2)
    table.style = 'Light Shading Accent 1'
    hdr_cells = table.rows[0].cells
    hdr_cells[0].text = 'Component'
    hdr_cells[1].text = 'Technology / Tools'
    
    for comp, tech in tech_stack:
        row_cells = table.add_row().cells
        row_cells[0].text = comp
        row_cells[1].text = tech

    # 3. Database Schema
    doc.add_heading('3. Database Schema', level=2)
    doc.add_paragraph('The system uses a PostgreSQL database with the following primary tables:')
    
    tables_info = [
        ('users', 'Stores user details and roles (Admin, Teacher, TA, Student).'),
        ('courses', 'Manages academic courses and their instructors.'),
        ('questions', 'Stores MCQ questions with difficulty levels and status.'),
        ('options', 'Stores multiple choices for each question.'),
        ('exams', 'Defines exam parameters like duration, mode, and timing.'),
        ('exam_questions', 'Mapping of questions to specific exams with marks.'),
        ('student_exam', 'Tracks student attempts and scores.'),
        ('student_answers', 'Logs specific answers provided by students during attempts.')
    ]
    
    for t_name, t_desc in tables_info:
        p = doc.add_paragraph(style='List Bullet')
        p.add_run(f'{t_name}: ').bold = True
        p.add_run(t_desc)

    # 4. Core Features Implemented
    doc.add_heading('4. Core Features Implemented', level=2)
    features = [
        'User Management: Role-based access control with secure login.',
        'Question Bank: Ability to add, edit, and categorize questions by difficulty and course.',
        'Exam Management: Teachers can create exams, set durations, and select questions.',
        'Online Exam Engine: Students can attempt exams with a live timer and auto-save functionality.',
        'Auto-Evaluation: System automatically calculates scores based on correct options.',
        'Generic Report Generator: Capability to list and filter data from various tables.',
        'Dashboards: Specialized views for different roles showing relevant statistics.'
    ]
    for feat in features:
        doc.add_paragraph(feat, style='List Bullet')

    # 5. Development Process
    doc.add_heading('5. Development Process', level=2)
    process_steps = [
        'Requirement Gathering: Defined the core needs for an MCQ system based on Assignment 4 specifications.',
        'Database Design: Created a normalized PostgreSQL schema with appropriate constraints and relationships.',
        'Backend Development: Implemented Express routes and controllers for authentication, exam management, and reporting.',
        'Frontend Development: Built an Angular 19 application with a modular structure, including shared components and role-protected routes.',
        'Integration & Testing: Connected frontend components with backend APIs, handled CORS, and verified end-to-end flows.',
        'Optimization: Improved query performance with indexes and ensured UI responsiveness.'
    ]
    for step in process_steps:
        doc.add_paragraph(step, style='List Bullet')

    # 6. Conclusion
    doc.add_heading('6. Conclusion', level=2)
    doc.add_paragraph(
        'The system successfully meets the requirements of a distributed MCQ platform, '
        'providing a secure and user-friendly environment for both educators and students.'
    )

    # Save the document
    file_path = os.path.join('d:\\ADS Lab\\Assignment4', 'Project_Report_Assignment4.docx')
    doc.save(file_path)
    print(f"Report generated successfully at: {file_path}")

if __name__ == "__main__":
    create_report()
