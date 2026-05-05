const express = require('express');
const cors = require('cors')
const pool = require('./db')

const app = express();
app.use(cors());
app.use(express.json());

app.get("/get_table",async (req,res)=>{
   const result = await pool.query("SELECT table_name FROM information_schema.tables")
   res.json(result.rows.map(r => r.table_name));
})

app.delete("/del/:table/:id",async(req,res)=>{
    const {table,id} = req.params;
   await pool.query(`DELETE FROM ${table} where id = ${id}`)
      res.json({ success: true });
})

app.post("/post_table/:table",async(req,res)=>{
    const {table} = req.params;
    const body = req.body;
    // console.log(body);
    await pool.query(`INSERT into ${table}(id,name) values (${body.id}, '${body.name}');`)
    res.json({success:true});
})

app.listen(3000,()=>{
    console.log("server started");
})