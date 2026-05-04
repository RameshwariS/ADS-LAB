const express = require("express");
const db = require("./db");
const { verifyToken, requireRole } = require("./authMiddleware");
const { TABLES, getTableDefinition } = require("./universitySchema");

const router = express.Router();

function normalizePayload(meta, rawPayload) {
  const payload = rawPayload || {};
  const out = {};
  for (const column of meta.columns) {
    if (!(column.name in payload)) {
      continue;
    }
    let value = payload[column.name];
    if (value === "") {
      value = null;
    }
    if (column.type === "number" && value !== null && value !== undefined) {
      const parsed = Number(value);
      if (Number.isNaN(parsed)) {
        throw new Error(`Invalid number for ${column.name}`);
      }
      value = parsed;
    }
    out[column.name] = value;
  }
  return out;
}

function validateRequired(meta, payload) {
  for (const column of meta.columns) {
    if (!column.required) {
      continue;
    }
    if (payload[column.name] === undefined || payload[column.name] === null) {
      return column.name;
    }
  }
  return null;
}

function primaryKeyWhere(meta, keys, startIndex = 1) {
  const clauses = [];
  const values = [];
  let idx = startIndex;
  for (const key of meta.primaryKey) {
    if (!(key in keys)) {
      throw new Error(`Missing key field: ${key}`);
    }
    clauses.push(`${key} = $${idx++}`);
    values.push(keys[key]);
  }
  return { clause: clauses.join(" AND "), values, nextIndex: idx };
}

router.get("/metadata", verifyToken, (req, res) => {
  const metadata = Object.entries(TABLES).map(([table, def]) => ({
    table,
    primaryKey: def.primaryKey,
    columns: def.columns
  }));
  res.json(metadata);
});

router.get("/:table", verifyToken, async (req, res) => {
  const table = req.params.table;
  const meta = getTableDefinition(table);
  if (!meta) {
    return res.status(400).json({ message: "Table not allowed" });
  }

  try {
    const orderBy = meta.primaryKey.join(", ");
    const q = await db.query(`SELECT * FROM ${table} ORDER BY ${orderBy}`);
    res.json(q.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching rows" });
  }
});

router.post("/:table", verifyToken, requireRole("admin"), async (req, res) => {
  const table = req.params.table;
  const meta = getTableDefinition(table);
  if (!meta) {
    return res.status(400).json({ message: "Table not allowed" });
  }

  try {
    const payload = normalizePayload(meta, req.body);
    const missingField = validateRequired(meta, payload);
    if (missingField) {
      return res.status(400).json({ message: `Missing required field: ${missingField}` });
    }

    const columns = Object.keys(payload);
    if (!columns.length) {
      return res.status(400).json({ message: "No columns provided" });
    }

    const placeholders = columns.map((_, i) => `$${i + 1}`).join(", ");
    const values = columns.map((c) => payload[c]);
    await db.query(
      `INSERT INTO ${table}(${columns.join(", ")}) VALUES(${placeholders})`,
      values
    );
    res.json({ message: "Inserted" });
  } catch (err) {
    console.error(err);
    if (err.message && err.message.startsWith("Invalid number")) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Insert failed", detail: err.detail || null });
  }
});

router.put("/:table", verifyToken, requireRole("admin"), async (req, res) => {
  const table = req.params.table;
  const meta = getTableDefinition(table);
  if (!meta) {
    return res.status(400).json({ message: "Table not allowed" });
  }

  const keys = req.body?.keys || {};
  try {
    const data = normalizePayload(meta, req.body?.data);
    const nonPkColumns = Object.keys(data).filter((c) => !meta.primaryKey.includes(c));
    if (!nonPkColumns.length) {
      return res.status(400).json({ message: "No updatable fields provided" });
    }

    const setClause = nonPkColumns.map((c, i) => `${c} = $${i + 1}`).join(", ");
    const setValues = nonPkColumns.map((c) => data[c]);
    const where = primaryKeyWhere(meta, keys, setValues.length + 1);
    const values = [...setValues, ...where.values];

    const q = await db.query(
      `UPDATE ${table} SET ${setClause} WHERE ${where.clause}`,
      values
    );
    if (!q.rowCount) {
      return res.status(404).json({ message: "Row not found" });
    }
    res.json({ message: "Updated" });
  } catch (err) {
    console.error(err);
    if (err.message && (err.message.startsWith("Invalid number") || err.message.startsWith("Missing key field"))) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Update failed", detail: err.detail || null });
  }
});

router.delete("/:table", verifyToken, requireRole("admin"), async (req, res) => {
  const table = req.params.table;
  const meta = getTableDefinition(table);
  if (!meta) {
    return res.status(400).json({ message: "Table not allowed" });
  }

  const keys = req.body?.keys || {};
  try {
    const where = primaryKeyWhere(meta, keys);
    const q = await db.query(`DELETE FROM ${table} WHERE ${where.clause}`, where.values);
    if (!q.rowCount) {
      return res.status(404).json({ message: "Row not found" });
    }
    res.json({ message: "Deleted" });
  } catch (err) {
    console.error(err);
    if (err.message && err.message.startsWith("Missing key field")) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Delete failed", detail: err.detail || null });
  }
});

module.exports = router;


//gives the metadata for the tables, and also allows to do crud operations on the tables. Only admin can do post, put and delete operations