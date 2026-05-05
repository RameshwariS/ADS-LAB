const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

// connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/testdb');

// common schema
const schema = new mongoose.Schema({
  id: Number,
  name: String
}, { strict: false });

// dynamic model (collection = table)
const getModel = (collection) => {
  return mongoose.models[collection] ||
         mongoose.model(collection, schema, collection);
};

// DELETE
app.delete("/del/:table/:id", async (req, res) => {
  const { table, id } = req.params;
  const Model = getModel(table);

  await Model.deleteOne({ id: Number(id) });

  res.json({ success: true });
});

// INSERT
app.post("/post_table/:table", async (req, res) => {
  const { table } = req.params;
  const { id, name } = req.body;

  const Model = getModel(table);

  await Model.create({ id, name });

  res.json({ success: true });
});

app.listen(3000, () => {
  console.log("server started");
});