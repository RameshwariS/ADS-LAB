create extension if not exists "uuid-ossp";

do $$ begin
    create type "enum_Users_role" as enum ('Admin', 'Teacher', 'Student');
exception
    when duplicate_object then null;
end $$;

do $$ begin
    create type "enum_Questions_difficulty" as enum ('Easy', 'Medium', 'Hard');
exception
    when duplicate_object then null;
end $$;

create table if not exists "Users" (
    "id" uuid primary key default uuid_generate_v4(),
    "name" varchar(255) not null,
    "email" varchar(255) not null unique,
    "password" varchar(255) not null,
    "role" "enum_Users_role" not null default 'Student',
    "createdAt" timestamp with time zone not null default current_timestamp,
    "updatedAt" timestamp with time zone not null default current_timestamp
);

create table if not exists "Questions" (
    "id" uuid primary key default uuid_generate_v4(),
    "questionText" text not null,
    "imageUrl" varchar(255),
    "mathExpression" text,
    "difficulty" "enum_Questions_difficulty" default 'Medium',
    "createdBy" uuid not null references "Users"("id") on delete cascade,
    "createdAt" timestamp with time zone not null default current_timestamp,
    "updatedAt" timestamp with time zone not null default current_timestamp
);

create table if not exists "Options" (
    "id" uuid primary key default uuid_generate_v4(),
    "optionText" varchar(255) not null,
    "isCorrect" boolean default false,
    "questionId" uuid not null references "Questions"("id") on delete cascade
);

create table if not exists "Exams" (
    "id" uuid primary key default uuid_generate_v4(),
    "title" varchar(255) not null,
    "description" text,
    "startTime" timestamp with time zone,
    "endTime" timestamp with time zone,
    "durationMinutes" integer,
    "isPublished" boolean default false,
    "createdBy" uuid not null references "Users"("id") on delete cascade,
    "createdAt" timestamp with time zone not null default current_timestamp,
    "updatedAt" timestamp with time zone not null default current_timestamp
);

create table if not exists "ExamQuestions" (
    "ExamId" uuid references "Exams"("id") on delete cascade,
    "QuestionId" uuid references "Questions"("id") on delete cascade,
    primary key ("ExamId", "QuestionId")
);