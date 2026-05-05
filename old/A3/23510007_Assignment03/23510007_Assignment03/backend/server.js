const express = require("express");
const cors = require("cors");

const auth = require("./auth");
const entities = require("./entities");
const report = require("./report");
const { verifyToken } = require('./authMiddleware');

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api", auth);
app.use("/api/entities", entities);
app.use("/api/report", report);

app.get('/api/me', verifyToken, (req,res)=>{
	res.json({ user: req.user });
});

app.listen(3000,()=>console.log("Server running"));
