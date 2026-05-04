const TABLES = {
  classroom: {
    primaryKey: ["building", "room_number"],
    columns: [
      { name: "building", type: "text", required: true },
      { name: "room_number", type: "text", required: true },
      { name: "capacity", type: "number", required: true }
    ]
  },
  department: {
    primaryKey: ["dept_name"],
    columns: [
      { name: "dept_name", type: "text", required: true },
      { name: "building", type: "text", required: false },
      { name: "budget", type: "number", required: true }
    ]
  },
  course: {
    primaryKey: ["course_id"],
    columns: [
      { name: "course_id", type: "text", required: true },
      { name: "title", type: "text", required: true },
      { name: "dept_name", type: "text", required: false },
      { name: "credits", type: "number", required: true }
    ]
  },
  instructor: {
    primaryKey: ["id"],
    columns: [
      { name: "id", type: "text", required: true },
      { name: "name", type: "text", required: true },
      { name: "dept_name", type: "text", required: false },
      { name: "salary", type: "number", required: true }
    ]
  },
  section: {
    primaryKey: ["course_id", "sec_id", "semester", "year"],
    columns: [
      { name: "course_id", type: "text", required: true },
      { name: "sec_id", type: "text", required: true },
      { name: "semester", type: "text", required: true },
      { name: "year", type: "number", required: true },
      { name: "building", type: "text", required: false },
      { name: "room_number", type: "text", required: false },
      { name: "time_slot_id", type: "text", required: false }
    ]
  },
  teaches: {
    primaryKey: ["id", "course_id", "sec_id", "semester", "year"],
    columns: [
      { name: "id", type: "text", required: true },
      { name: "course_id", type: "text", required: true },
      { name: "sec_id", type: "text", required: true },
      { name: "semester", type: "text", required: true },
      { name: "year", type: "number", required: true }
    ]
  },
  student: {
    primaryKey: ["id"],
    columns: [
      { name: "id", type: "text", required: true },
      { name: "name", type: "text", required: true },
      { name: "dept_name", type: "text", required: false },
      { name: "tot_cred", type: "number", required: true }
    ]
  },
  takes: {
    primaryKey: ["id", "course_id", "sec_id", "semester", "year"],
    columns: [
      { name: "id", type: "text", required: true },
      { name: "course_id", type: "text", required: true },
      { name: "sec_id", type: "text", required: true },
      { name: "semester", type: "text", required: true },
      { name: "year", type: "number", required: true },
      { name: "grade", type: "text", required: false }
    ]
  },
  advisor: {
    primaryKey: ["s_id"],
    columns: [
      { name: "s_id", type: "text", required: true },
      { name: "i_id", type: "text", required: false }
    ]
  },
  time_slot: {
    primaryKey: ["time_slot_id", "day", "start_time"],
    columns: [
      { name: "time_slot_id", type: "text", required: true },
      { name: "day", type: "text", required: true },
      { name: "start_time", type: "text", required: true },
      { name: "end_time", type: "text", required: true }
    ]
  },
  prereq: {
    primaryKey: ["course_id", "prereq_id"],
    columns: [
      { name: "course_id", type: "text", required: true },
      { name: "prereq_id", type: "text", required: true }
    ]
  }
};

function getTableDefinition(table) {
  return TABLES[table] || null;
}

module.exports = {
  TABLES,
  getTableDefinition
};
