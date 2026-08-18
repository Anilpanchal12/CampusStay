-- HostelHub PostgreSQL Schema
-- Manually created based on the exact Sequelize backend models
-- Note: Table names are singular due to Sequelize's freezeTableName: true setting.

CREATE TABLE "room" (
  "id" SERIAL PRIMARY KEY,
  "block" VARCHAR(50) NOT NULL,
  "floor" INTEGER NOT NULL,
  "room_number" VARCHAR(20) NOT NULL,
  "room_type" VARCHAR(50),
  "capacity" INTEGER,
  CONSTRAINT "room_block_floor_room_number_unique" UNIQUE ("block", "floor", "room_number")
);

CREATE TABLE "user" (
  "id" SERIAL PRIMARY KEY,
  "student_id_num" VARCHAR(50) UNIQUE,
  "name" VARCHAR(100) NOT NULL,
  "gender" VARCHAR(20),
  "email" VARCHAR(120) NOT NULL UNIQUE,
  "password" VARCHAR(200) NOT NULL,
  "role" VARCHAR(255) DEFAULT 'student' NOT NULL,
  "phone" VARCHAR(20),
  "course" VARCHAR(100),
  "guardian_name" VARCHAR(100),
  "guardian_phone" VARCHAR(20),
  "join_date" VARCHAR(20),
  "is_active" BOOLEAN DEFAULT TRUE NOT NULL,
  "previous_bed_id" INTEGER -- Note: Circular foreign key constraint usually added after bed table creation
);

CREATE TABLE "bed" (
  "id" SERIAL PRIMARY KEY,
  "room_id" INTEGER NOT NULL REFERENCES "room" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "bed_label" VARCHAR(10),
  "status" VARCHAR(255) DEFAULT 'Vacant' NOT NULL,
  "student_id" INTEGER UNIQUE REFERENCES "user" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "bed_room_id_bed_label_unique" UNIQUE ("room_id", "bed_label")
);

-- Add the circular foreign key from user to bed
ALTER TABLE "user" ADD CONSTRAINT "user_previous_bed_id_fkey" FOREIGN KEY ("previous_bed_id") REFERENCES "bed" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "system_settings" (
  "id" SERIAL PRIMARY KEY,
  "key" VARCHAR(255) NOT NULL UNIQUE,
  "value" TEXT
);

CREATE TABLE "mess_menu" (
  "id" SERIAL PRIMARY KEY,
  "day" VARCHAR(20) NOT NULL UNIQUE,
  "breakfast" VARCHAR(255),
  "lunch" VARCHAR(255),
  "dinner" VARCHAR(255)
);

CREATE TABLE "room_request" (
  "id" SERIAL PRIMARY KEY,
  "student_id" INTEGER NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "request_type" VARCHAR(50) NOT NULL,
  "preference" VARCHAR(50),
  "reason" VARCHAR(200),
  "status" VARCHAR(20) DEFAULT 'Pending' NOT NULL
);

CREATE TABLE "leave_request" (
  "id" SERIAL PRIMARY KEY,
  "student_id" INTEGER NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "start_date" VARCHAR(20),
  "end_date" VARCHAR(20),
  "reason" VARCHAR(200),
  "status" VARCHAR(20) DEFAULT 'Pending' NOT NULL
);

CREATE TABLE "fee" (
  "id" SERIAL PRIMARY KEY,
  "student_id" INTEGER NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "type" VARCHAR(50) NOT NULL,
  "amount" DECIMAL(10,2) NOT NULL,
  "month" VARCHAR(20) NOT NULL,
  "status" VARCHAR(20) DEFAULT 'Pending' NOT NULL
);

CREATE TABLE "complaint" (
  "id" SERIAL PRIMARY KEY,
  "student_id" INTEGER NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "category" VARCHAR(50) NOT NULL,
  "description" VARCHAR(500) NOT NULL,
  "status" VARCHAR(20) DEFAULT 'Open' NOT NULL
);

CREATE TABLE "meal_skip" (
  "id" SERIAL PRIMARY KEY,
  "student_id" INTEGER NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "date" VARCHAR(20) NOT NULL,
  "meal_type" VARCHAR(50) NOT NULL
);

CREATE TABLE "special_meal_request" (
  "id" SERIAL PRIMARY KEY,
  "student_id" INTEGER NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "date" VARCHAR(20) NOT NULL,
  "description" VARCHAR(200) NOT NULL,
  "status" VARCHAR(20) DEFAULT 'Pending' NOT NULL
);

CREATE TABLE "food_feedback" (
  "id" SERIAL PRIMARY KEY,
  "student_id" INTEGER NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "date" VARCHAR(20) NOT NULL,
  "rating" INTEGER NOT NULL,
  "comments" VARCHAR(500)
);

CREATE TABLE "exit_request" (
  "id" SERIAL PRIMARY KEY,
  "student_id" INTEGER NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "reason" VARCHAR(200),
  "status" VARCHAR(20) DEFAULT 'Pending' NOT NULL
);

-- CREATE INDEXES
CREATE INDEX "user_role_idx" ON "user" ("role");
CREATE INDEX "user_is_active_idx" ON "user" ("is_active");
CREATE INDEX "user_previous_bed_id_idx" ON "user" ("previous_bed_id");

CREATE INDEX "bed_status_idx" ON "bed" ("status");

CREATE INDEX "room_request_student_id_status_idx" ON "room_request" ("student_id", "status");

CREATE INDEX "leave_request_student_id_status_idx" ON "leave_request" ("student_id", "status");
CREATE INDEX "leave_request_dates_idx" ON "leave_request" ("start_date", "end_date");

CREATE INDEX "fee_student_id_month_idx" ON "fee" ("student_id", "month");
CREATE INDEX "fee_status_idx" ON "fee" ("status");

CREATE INDEX "complaint_student_id_status_idx" ON "complaint" ("student_id", "status");

CREATE INDEX "meal_skip_student_id_date_idx" ON "meal_skip" ("student_id", "date");

CREATE INDEX "special_meal_request_student_id_status_idx" ON "special_meal_request" ("student_id", "status");
CREATE INDEX "special_meal_request_date_idx" ON "special_meal_request" ("date");

CREATE INDEX "food_feedback_student_id_date_idx" ON "food_feedback" ("student_id", "date");

CREATE INDEX "exit_request_student_id_status_idx" ON "exit_request" ("student_id", "status");
