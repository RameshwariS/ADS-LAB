#!/usr/bin/env python3
"""
load_to_neo4j.py - Load parsed Cora CSVs into Neo4j via Python driver
Assignment 11 - 7CS371 Advanced Database System Lab

Usage:
    python3 load_to_neo4j.py --uri bolt://localhost:7687 --user neo4j --password <pwd>
"""

import csv
import argparse
import sys
from pathlib import Path
from neo4j import GraphDatabase

DATA_DIR = Path("cora_parsed")
BATCH_SIZE = 500

class CoraLoader:
    def __init__(self, uri, user, password):
        self.driver = GraphDatabase.driver(uri, auth=(user, password))
        print(f"[INFO] Connected to Neo4j at {uri}")

    def close(self):
        self.driver.close()

    def _read_csv(self, filename):
        path = DATA_DIR / filename
        if not path.exists():
            print(f"[ERROR] {path} not found. Run download_cora.py first.")
            sys.exit(1)
        with open(path) as f:
            return list(csv.DictReader(f))

    def _batch(self, lst):
        for i in range(0, len(lst), BATCH_SIZE):
            yield lst[i:i+BATCH_SIZE]

    def load_papers(self):
        rows = self._read_csv("papers.csv")
        print(f"[INFO] Loading {len(rows)} papers ...")
        with self.driver.session() as s:
            for batch in self._batch(rows):
                s.run("""
                    UNWIND $rows AS row
                    MERGE (p:Paper {paperId: row.paper_id})
                    SET p.title = row.title, p.year = toInteger(row.year)
                """, rows=batch)
        print(f"[OK]  Papers loaded.")

    def load_classifications(self):
        rows = self._read_csv("classifications.csv")
        print(f"[INFO] Loading {len(rows)} classifications ...")
        with self.driver.session() as s:
            s.run("""
                UNWIND $rows AS row
                MERGE (c:Classification {name: row.name})
                SET c.level = toInteger(row.level)
            """, rows=rows)
        print(f"[OK]  Classifications loaded.")

    def load_class_hierarchy(self):
        rows = self._read_csv("class_hierarchy.csv")
        print(f"[INFO] Loading {len(rows)} hierarchy relationships ...")
        with self.driver.session() as s:
            for batch in self._batch(rows):
                s.run("""
                    UNWIND $rows AS row
                    MATCH (p:Classification {name: row.parent_name})
                    MATCH (c:Classification {name: row.child_name})
                    MERGE (p)-[:HAS_SUBCLASS]->(c)
                """, rows=batch)
        print(f"[OK]  Hierarchy loaded.")

    def load_paper_classes(self):
        rows = self._read_csv("paper_classes.csv")
        print(f"[INFO] Loading {len(rows)} paper-classification links ...")
        with self.driver.session() as s:
            for batch in self._batch(rows):
                s.run("""
                    UNWIND $rows AS row
                    MATCH (p:Paper          {paperId: row.paper_id})
                    MATCH (c:Classification {name:    row.class_name})
                    MERGE (p)-[:CLASSIFIED_AS]->(c)
                """, rows=batch)
        print(f"[OK]  Paper classifications loaded.")

    def load_authors(self):
        rows = self._read_csv("authors.csv")
        print(f"[INFO] Loading {len(rows)} authors ...")
        with self.driver.session() as s:
            for batch in self._batch(rows):
                s.run("""
                    UNWIND $rows AS row
                    MERGE (a:Author {authorId: row.author_id})
                    SET a.name = row.name
                """, rows=batch)
        print(f"[OK]  Authors loaded.")

    def load_paper_authors(self):
        rows = self._read_csv("paper_authors.csv")
        print(f"[INFO] Loading {len(rows)} authorship links ...")
        with self.driver.session() as s:
            for batch in self._batch(rows):
                s.run("""
                    UNWIND $rows AS row
                    MATCH (a:Author {authorId: row.author_id})
                    MATCH (p:Paper  {paperId:  row.paper_id})
                    MERGE (a)-[:WROTE]->(p)
                """, rows=batch)
        print(f"[OK]  Authorship loaded.")

    def load_citations(self):
        rows = self._read_csv("citations.csv")
        print(f"[INFO] Loading {len(rows)} citations ...")
        with self.driver.session() as s:
            for batch in self._batch(rows):
                s.run("""
                    UNWIND $rows AS row
                    MATCH (src:Paper {paperId: row.source_id})
                    MATCH (dst:Paper {paperId: row.target_id})
                    MERGE (src)-[:CITES]->(dst)
                """, rows=batch)
        print(f"[OK]  Citations loaded.")

    def verify(self):
        with self.driver.session() as s:
            result = s.run("""
                MATCH (p:Paper)          RETURN 'Papers'          AS label, count(p) AS count
                UNION ALL
                MATCH (a:Author)         RETURN 'Authors'         AS label, count(a) AS count
                UNION ALL
                MATCH (c:Classification) RETURN 'Classifications' AS label, count(c) AS count
                UNION ALL
                MATCH ()-[r:CITES]->()   RETURN 'Citations'       AS label, count(r) AS count
                UNION ALL
                MATCH ()-[r:WROTE]->()   RETURN 'Authorship'      AS label, count(r) AS count
            """)
            print("\n[SUMMARY]")
            for record in result:
                print(f"  {record['label']:<20}: {record['count']}")

def main():
    parser = argparse.ArgumentParser(description="Load Cora data into Neo4j")
    parser.add_argument("--uri",      default="bolt://localhost:7687")
    parser.add_argument("--user",     default="neo4j")
    parser.add_argument("--password", required=True)
    args = parser.parse_args()

    loader = CoraLoader(args.uri, args.user, args.password)
    try:
        loader.load_papers()
        loader.load_classifications()
        loader.load_class_hierarchy()
        loader.load_paper_classes()
        loader.load_authors()
        loader.load_paper_authors()
        loader.load_citations()
        loader.verify()
    finally:
        loader.close()

if __name__ == "__main__":
    main()
