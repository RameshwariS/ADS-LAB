drop table if exists teaches cascade;
drop table if exists advisor cascade;
drop table if exists takes cascade;
drop table if exists section cascade;
drop table if exists prereq cascade;
drop table if exists instructor cascade;
drop table if exists student cascade;
drop table if exists course cascade;
drop table if exists time_slot cascade;
drop table if exists classroom cascade;
drop table if exists department cascade;
drop table if exists users cascade;

create table users (
  id serial primary key,
  username varchar(50) unique not null,
  password varchar(255) not null,
  role varchar(20) not null default 'user'
);

create table classroom (
  building varchar(15),
  room_number varchar(7),
  capacity numeric(4,0) check (capacity > 0),
  primary key (building, room_number)
);

create table department (
  dept_name varchar(20) primary key,
  building varchar(15),
  budget numeric(12,2) check (budget > 0)
);

create table course (
  course_id varchar(8) primary key,
  title varchar(50) not null,
  dept_name varchar(20),
  credits numeric(2,0) check (credits > 0),
  foreign key (dept_name) references department(dept_name) on delete set null
);

create table instructor (
  id varchar(5) primary key,
  name varchar(20) not null,
  dept_name varchar(20),
  salary numeric(8,2) check (salary > 29000),
  foreign key (dept_name) references department(dept_name) on delete set null
);

create table student (
  id varchar(5) primary key,
  name varchar(20) not null,
  dept_name varchar(20),
  tot_cred numeric(3,0) check (tot_cred >= 0),
  foreign key (dept_name) references department(dept_name) on delete set null
);

create table time_slot (
  time_slot_id varchar(4),
  day varchar(10),
  start_time time,
  end_time time,
  primary key (time_slot_id, day, start_time),
  check (start_time < end_time)
);

create table section (
  course_id varchar(8),
  sec_id varchar(8),
  semester varchar(6) check (semester in ('Spring', 'Summer', 'Fall', 'Winter')),
  year numeric(4,0) check (year > 1990),
  building varchar(15),
  room_number varchar(7),
  time_slot_id varchar(4),
  primary key (course_id, sec_id, semester, year),
  foreign key (course_id) references course(course_id) on delete cascade,
  foreign key (building, room_number) references classroom(building, room_number) on delete set null
);

create table teaches (
  id varchar(5),
  course_id varchar(8),
  sec_id varchar(8),
  semester varchar(6),
  year numeric(4,0),
  primary key (id, course_id, sec_id, semester, year),
  foreign key (id) references instructor(id) on delete cascade,
  foreign key (course_id, sec_id, semester, year) references section(course_id, sec_id, semester, year) on delete cascade
);

create table takes (
  id varchar(5),
  course_id varchar(8),
  sec_id varchar(8),
  semester varchar(6),
  year numeric(4,0),
  grade varchar(2),
  primary key (id, course_id, sec_id, semester, year),
  foreign key (id) references student(id) on delete cascade,
  foreign key (course_id, sec_id, semester, year) references section(course_id, sec_id, semester, year) on delete cascade
);

create table advisor (
  s_id varchar(5) primary key,
  i_id varchar(5),
  foreign key (s_id) references student(id) on delete cascade,
  foreign key (i_id) references instructor(id) on delete set null
);

create table prereq (
  course_id varchar(8),
  prereq_id varchar(8),
  primary key (course_id, prereq_id),
  foreign key (course_id) references course(course_id) on delete cascade,
  foreign key (prereq_id) references course(course_id) on delete cascade
);

insert into users (username, password, role) values
('admin', 'admin123', 'admin'),
('staff1', 'staff123', 'staff'),
('viewer', 'viewer123', 'user');

insert into classroom (building, room_number, capacity) values
('Taylor', '101', 60),
('Taylor', '102', 40),
('Watson', '201', 80),
('Painter', '12', 35);

insert into department (dept_name, building, budget) values
('Comp. Sci.', 'Taylor', 100000.00),
('Biology', 'Watson', 90000.00),
('Physics', 'Watson', 70000.00),
('Music', 'Packard', 80000.00);

insert into course (course_id, title, dept_name, credits) values
('CS-101', 'Intro. to Computer Science', 'Comp. Sci.', 4),
('CS-190', 'Game Design', 'Comp. Sci.', 4),
('CS-315', 'Robotics', 'Comp. Sci.', 3),
('BIO-101', 'Intro. Biology', 'Biology', 3),
('PHY-101', 'Physical Principles', 'Physics', 4),
('MU-199', 'Music Video Production', 'Music', 3);

insert into instructor (id, name, dept_name, salary) values
('10101', 'Srinivasan', 'Comp. Sci.', 65000.00),
('12121', 'Wu', 'Biology', 90000.00),
('15151', 'Mozart', 'Music', 40000.00),
('22222', 'Einstein', 'Physics', 95000.00);

insert into student (id, name, dept_name, tot_cred) values
('00128', 'Zhang', 'Comp. Sci.', 102),
('12345', 'Shankar', 'Comp. Sci.', 32),
('19991', 'Brandt', 'Biology', 80),
('44553', 'Singh', 'Physics', 56),
('76543', 'Brown', 'Comp. Sci.', 58);

insert into time_slot (time_slot_id, day, start_time, end_time) values
('A', 'Monday', '08:00:00', '09:15:00'),
('A', 'Wednesday', '08:00:00', '09:15:00'),
('B', 'Tuesday', '10:00:00', '11:15:00'),
('B', 'Thursday', '10:00:00', '11:15:00');

insert into section (course_id, sec_id, semester, year, building, room_number, time_slot_id) values
('CS-101', '1', 'Fall', 2025, 'Taylor', '101', 'A'),
('CS-190', '1', 'Fall', 2025, 'Taylor', '102', 'B'),
('BIO-101', '1', 'Spring', 2026, 'Watson', '201', 'A'),
('PHY-101', '1', 'Spring', 2026, 'Watson', '201', 'B');

insert into teaches (id, course_id, sec_id, semester, year) values
('10101', 'CS-101', '1', 'Fall', 2025),
('10101', 'CS-190', '1', 'Fall', 2025),
('22222', 'PHY-101', '1', 'Spring', 2026);

insert into takes (id, course_id, sec_id, semester, year, grade) values
('12345', 'CS-101', '1', 'Fall', 2025, 'A'),
('76543', 'CS-190', '1', 'Fall', 2025, 'B+'),
('44553', 'PHY-101', '1', 'Spring', 2026, 'A-');

insert into advisor (s_id, i_id) values
('12345', '10101'),
('76543', '10101'),
('44553', '22222');

insert into prereq (course_id, prereq_id) values
('CS-190', 'CS-101'),
('CS-315', 'CS-190');