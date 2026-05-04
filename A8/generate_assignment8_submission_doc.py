from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Pt


OUTPUT_FILE = "23510007_Assignment08_doc.docx"


def add_bullets(doc, items):
    for item in items:
        doc.add_paragraph(item, style="List Bullet")


def add_numbered(doc, items):
    for item in items:
        doc.add_paragraph(item, style="List Number")


def add_table(doc, headers, rows):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    header_cells = table.rows[0].cells
    for idx, header in enumerate(headers):
        header_cells[idx].text = header

    for row in rows:
        cells = table.add_row().cells
        for idx, value in enumerate(row):
            cells[idx].text = value
    return table


def set_normal_style(doc):
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(11)


def create_document():
    doc = Document()
    set_normal_style(doc)

    title = doc.add_heading("Assignment 8 Submission Document", 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    subtitle = doc.add_paragraph("Distributed PostgreSQL 3-Node Cluster using Docker and postgres_fdw")
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    meta = doc.add_paragraph("Roll No.: 23510007 | Course: ADS Lab | TY B.Tech. CSE")
    meta.alignment = WD_ALIGN_PARAGRAPH.CENTER

    doc.add_paragraph()

    doc.add_heading("1. Aim", level=1)
    doc.add_paragraph(
        "To design and implement a distributed relational database environment using three PostgreSQL nodes "
        "running in Docker containers, and to demonstrate distributed querying and CRUD operations using "
        "the postgres_fdw foreign data wrapper."
    )

    doc.add_heading("2. Objective", level=1)
    add_bullets(
        doc,
        [
            "Create a three-node PostgreSQL cluster on a single machine using Docker Compose.",
            "Store the University MIS database on Node 1 and the Online MCQ Examination database on Node 2.",
            "Use Node 3 as a coordinator database that accesses remote tables from Node 1 and Node 2.",
            "Configure postgres_fdw links between the nodes for remote table access.",
            "Demonstrate distributed SELECT, INSERT, UPDATE, DELETE, and cross-node JOIN operations.",
        ],
    )

    doc.add_heading("3. Software and Tools Used", level=1)
    add_table(
        doc,
        ["Tool / Technology", "Purpose"],
        [
            ["PostgreSQL", "Database engine used for all three nodes"],
            ["Docker Desktop", "Runs isolated PostgreSQL containers"],
            ["Docker Compose", "Starts and manages the three-node cluster"],
            ["postgres_fdw", "Enables foreign table access between PostgreSQL databases"],
            ["PowerShell", "Runs setup and demonstration scripts"],
            ["psql", "Command-line PostgreSQL client used for verification"],
        ],
    )

    doc.add_heading("4. System Architecture", level=1)
    doc.add_paragraph(
        "The system contains three PostgreSQL containers connected through one Docker bridge network named "
        "pg_cluster_net. Each node has its own database and port mapping. The distributed behavior is achieved "
        "by importing remote tables as foreign tables through postgres_fdw."
    )
    add_table(
        doc,
        ["Node", "Container", "Host Port", "Database", "Role"],
        [
            ["Node 1", "pg_node1", "5431", "student_mis", "Stores University MIS data"],
            ["Node 2", "pg_node2", "5432", "mcq_system", "Stores MCQ Examination data"],
            ["Node 3", "pg_node3", "5433", "distributed_db", "Coordinator node using FDW"],
        ],
    )

    doc.add_heading("5. Node Responsibilities", level=1)
    doc.add_heading("5.1 Node 1: University MIS Database", level=2)
    doc.add_paragraph(
        "Node 1 creates and owns the student_mis database. It stores academic data such as students, "
        "instructors, courses, sections, enrollments, teaching assignments, advisors, and users."
    )

    doc.add_heading("5.2 Node 2: Online MCQ Examination Database", level=2)
    doc.add_paragraph(
        "Node 2 creates and owns the mcq_system database. It stores exam-platform data such as users, "
        "courses, questions, options, exams, exam-question mappings, student exams, and student answers."
    )

    doc.add_heading("5.3 Node 3: Distributed Coordinator Database", level=2)
    doc.add_paragraph(
        "Node 3 creates the distributed_db database. It does not store the main application records locally. "
        "Instead, it imports foreign tables from Node 1 and Node 2 and provides a single logical access point "
        "for distributed queries."
    )

    doc.add_heading("6. Implementation Files", level=1)
    add_table(
        doc,
        ["File", "Description"],
        [
            ["docker-cluster/docker-compose.yml", "Defines the three PostgreSQL containers and shared Docker network"],
            ["docker-cluster/node1/init.sql", "Creates and seeds the student_mis database on Node 1"],
            ["docker-cluster/node2/init.sql", "Creates and seeds the mcq_system database on Node 2"],
            ["docker-cluster/node3/init.sql", "Creates the distributed_db coordinator database on Node 3"],
            ["docker-cluster/setup-fdw.ps1", "Creates foreign servers, user mappings, schemas, and foreign tables"],
            ["docker-cluster/demo.ps1", "Runs the full distributed CRUD and query demonstration"],
            ["Assignment8_Detailed_Explanation.md", "Detailed written explanation of the assignment implementation"],
        ],
    )

    doc.add_heading("7. FDW Configuration", level=1)
    doc.add_paragraph(
        "postgres_fdw is enabled on the required databases. The setup script creates foreign servers and imports "
        "selected remote tables into local schemas. This allows SQL statements to be written against remote tables "
        "as if they were local tables."
    )
    add_table(
        doc,
        ["Connection", "Local Schema", "Remote Database", "Purpose"],
        [
            ["Node 1 to Node 2", "a4_fdw", "mcq_system", "Node 1 can access MCQ tables"],
            ["Node 2 to Node 1", "a3_fdw", "student_mis", "Node 2 can access MIS tables"],
            ["Node 3 to Node 1", "a3_fdw", "student_mis", "Coordinator can access MIS tables"],
            ["Node 3 to Node 2", "a4_fdw", "mcq_system", "Coordinator can access MCQ tables"],
        ],
    )

    doc.add_heading("8. Execution Procedure", level=1)
    add_numbered(
        doc,
        [
            'Open PowerShell and move to the folder: cd "D:\\ADS Lab\\A8\\docker-cluster"',
            "Start all containers using: docker compose up -d",
            "Verify that pg_node1, pg_node2, and pg_node3 are running using: docker ps",
            "Run the FDW setup script using: .\\setup-fdw.ps1",
            "Run the complete demonstration using: .\\demo.ps1",
            "Connect to individual nodes using docker exec and psql for manual verification.",
        ],
    )

    doc.add_heading("9. Important SQL Demonstrations", level=1)
    doc.add_heading("9.1 Read Data from Remote Nodes", level=2)
    doc.add_paragraph("On Node 3, the following queries read data stored on Node 1 and Node 2:")
    doc.add_paragraph(
        "SELECT * FROM a3_fdw.student;\n"
        "SELECT question_id, question_text, status FROM a4_fdw.questions;",
        style="Intense Quote",
    )

    doc.add_heading("9.2 Distributed Join", level=2)
    doc.add_paragraph(
        "The view distributed_student_overview combines data from the MIS database on Node 1 and the MCQ "
        "database on Node 2. This proves that the coordinator can combine logically related data stored on "
        "different physical nodes."
    )
    doc.add_paragraph("SELECT * FROM distributed_student_overview;", style="Intense Quote")

    doc.add_heading("9.3 Remote Write Operations", level=2)
    doc.add_paragraph("The implementation demonstrates remote writes through FDW:")
    add_bullets(
        doc,
        [
            "Insert a student into Node 1 from Node 3.",
            "Insert a question into Node 2 from Node 3.",
            "Update a student record on Node 1 from Node 3.",
            "Insert and delete MCQ records on Node 2 from Node 1.",
            "Insert and delete student records on Node 1 from Node 2.",
        ],
    )

    doc.add_heading("10. Demo Script Flow", level=1)
    add_numbered(
        doc,
        [
            "Verify that all three containers are running.",
            "Show local tables and configured foreign servers.",
            "Read student data from Node 1 using Node 3.",
            "Read question data from Node 2 using Node 3.",
            "Run the distributed_student_overview cross-node view.",
            "Insert records into remote tables through FDW.",
            "Update remote data and verify the change.",
            "Perform direct Node 1 to Node 2 and Node 2 to Node 1 operations.",
            "Delete temporary records and clean up the demonstration data.",
        ],
    )

    doc.add_heading("11. Results and Observations", level=1)
    add_bullets(
        doc,
        [
            "All three PostgreSQL nodes were successfully started using Docker Compose.",
            "Each node runs independently with its own database and container identity.",
            "Foreign servers and schemas were configured successfully using postgres_fdw.",
            "Node 3 could read and write data stored on Node 1 and Node 2.",
            "Node 1 and Node 2 could also directly access each other using FDW links.",
            "The distributed view proved cross-node querying across two different databases.",
            "Remote CRUD operations confirmed that records remain physically stored on their target node.",
        ],
    )

    doc.add_heading("12. Viva Explanation", level=1)
    doc.add_paragraph(
        "This assignment implements a distributed PostgreSQL database system using three Docker containers. "
        "Node 1 stores the University MIS schema, Node 2 stores the Online MCQ Examination schema, and Node 3 "
        "acts as a coordinator. postgres_fdw is used to import remote tables as foreign tables, so Node 3 can "
        "query, join, insert, update, and delete data on the other nodes. Node 1 and Node 2 are also linked to "
        "each other. This proves that data is physically distributed but logically accessible through SQL."
    )

    doc.add_heading("13. Conclusion", level=1)
    doc.add_paragraph(
        "The assignment successfully demonstrates a distributed relational database setup using PostgreSQL, "
        "Docker, and postgres_fdw. The system distributes application data across multiple nodes while allowing "
        "transparent remote table access, distributed joins, and cross-node CRUD operations."
    )

    doc.save(OUTPUT_FILE)
    print(f"Created {OUTPUT_FILE}")


if __name__ == "__main__":
    create_document()
