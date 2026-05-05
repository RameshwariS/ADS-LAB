const express = require("express");
const db = require("./db");
const router = express.Router();
const { verifyToken, requireRole } = require('./authMiddleware');


router.get("/", verifyToken, async (req,res)=>{
  const q = await db.query(
    "SELECT s.*, d.name AS department FROM studentmis s LEFT JOIN departments d ON s.dept_id = d.id ORDER BY s.id" //stundent without dept still appear
  );
  res.json(q.rows);
});


router.post("/", verifyToken, requireRole('admin'), async (req,res)=>{
  const { name,email,dept_id } = req.body;
  await db.query(
    "INSERT INTO studentmis(name,email,dept_id) VALUES($1,$2,$3)",
    [name,email,dept_id]
  );
  res.send("Inserted");
});


router.put("/:id", verifyToken, requireRole('admin'), async (req,res)=>{
  const { name,email,dept_id } = req.body;
  await db.query(
    "UPDATE studentmis SET name=$1,email=$2,dept_id=$3 WHERE id=$4",
    [name,email,dept_id,req.params.id]
  );
  res.send("Updated");
});


router.delete("/:id", verifyToken, requireRole('admin'), async (req,res)=>{
  await db.query("DELETE FROM studentmis WHERE id=$1",[req.params.id]);
  res.send("Deleted");
});

module.exports = router;

//operations for student table, only admin can do post, put and delete operations
