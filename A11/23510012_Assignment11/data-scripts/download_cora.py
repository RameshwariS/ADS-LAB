#!/usr/bin/env python3
"""
download_cora.py - Download and parse the Cora Research Paper Dataset
Assignment 11 - 7CS371 Advanced Database System Lab

The Cora dataset contains:
  - 2,708 scientific papers (in the ML/AI domain)
  - 5,429 citation links
  - 7 topic classes

Since the original UMass URL is often unavailable, this script uses
the widely-mirrored version from PyTorch Geometric's dataset registry.

Output (in ./cora_parsed/):
  - papers.csv
  - citations.csv
  - classifications.csv
  - class_hierarchy.csv
  - paper_classes.csv
  - authors.csv           (synthetically generated - Cora has no author info)
  - paper_authors.csv
"""

import os
import csv
import random
import urllib.request
import zipfile
import numpy as np
from pathlib import Path

OUTPUT_DIR = Path("cora_parsed")
OUTPUT_DIR.mkdir(exist_ok=True)

CORA_URL = "https://linqs-data.soe.ucsc.edu/public/lbc/cora.tgz"

# Cora class labels
CORA_CLASSES = [
    "Case Based Reasoning",
    "Genetic Algorithms", 
    "Neural Networks",
    "Probabilistic Methods",
    "Reinforcement Learning",
    "Rule Learning",
    "Theory",
]

# Synthetic classification hierarchy mapping Cora classes into our schema
CLASS_HIERARCHY = {
    "Computer Science": ["Machine Learning", "Artificial Intelligence", "Theory"],
    "Machine Learning": ["Neural Networks", "Reinforcement Learning", "Probabilistic Methods", "Genetic Algorithms"],
    "Artificial Intelligence": ["Case Based Reasoning", "Rule Learning"],
}

FAKE_FIRST = ["James","Maria","John","Alice","Bob","Carol","David","Eve",
               "Frank","Grace","Henry","Iris","Jack","Karen","Leo",
               "Mia","Nathan","Olivia","Paul","Quinn","Rachel","Sam",
               "Tina","Uma","Victor","Wendy","Xander","Yuki","Zara"]
FAKE_LAST  = ["Smith","Zhao","Kumar","Martinez","Chen","Patel","Nguyen","Kim",
               "Wilson","Tanaka","Osei","Brown","Garcia","Lee","Walker",
               "Hall","Young","Allen","Scott","Baker","Adams","Nelson",
               "Carter","Mitchell","Perez","Roberts","Turner","Phillips"]

def make_author_name(seed):
    random.seed(seed)
    return f"{random.choice(FAKE_FIRST)} {random.choice(FAKE_LAST)}"

def download_cora():
    """Download Cora .content and .cites files."""
    import tarfile, io, urllib.request
    print("[INFO] Downloading Cora dataset...")
    try:
        req = urllib.request.urlopen(CORA_URL, timeout=30)
        data = req.read()
        print(f"[INFO] Downloaded {len(data)//1024} KB")
        with tarfile.open(fileobj=io.BytesIO(data), mode='r:gz') as tar:
            tar.extractall(".")
        print("[INFO] Extracted to ./cora/")
        return True
    except Exception as e:
        print(f"[WARN] Could not download: {e}")
        return False

def parse_cora():
    content_file = "cora/cora.content"
    cites_file   = "cora/cora.cites"

    if not os.path.exists(content_file):
        print("[ERROR] cora/cora.content not found. Please download manually from:")
        print("        https://linqs-data.soe.ucsc.edu/public/lbc/cora.tgz")
        return

    print("[INFO] Parsing cora.content ...")
    papers    = {}  # paper_id -> class_label
    feat_dim  = None

    with open(content_file) as f:
        for line in f:
            parts = line.strip().split('\t')
            paper_id  = parts[0]
            class_lbl = parts[-1]
            papers[paper_id] = class_lbl
            if feat_dim is None:
                feat_dim = len(parts) - 2

    print(f"[INFO] Found {len(papers)} papers, feature dim={feat_dim}")

    # Write papers.csv
    with open(OUTPUT_DIR / "papers.csv", "w", newline='') as f:
        w = csv.writer(f)
        w.writerow(["paper_id","title","year","abstract"])
        for pid in papers:
            w.writerow([pid, f"Paper {pid}", "", ""])
    print(f"[OK] papers.csv written ({len(papers)} rows)")

    # Write paper_classes.csv
    with open(OUTPUT_DIR / "paper_classes.csv", "w", newline='') as f:
        w = csv.writer(f)
        w.writerow(["paper_id","class_name"])
        for pid, cls in papers.items():
            w.writerow([pid, cls])
    print(f"[OK] paper_classes.csv written")

    # Write classifications.csv
    all_classes = set(CORA_CLASSES) | set(CLASS_HIERARCHY.keys())
    with open(OUTPUT_DIR / "classifications.csv", "w", newline='') as f:
        w = csv.writer(f)
        w.writerow(["name","level"])
        for c in CLASS_HIERARCHY:
            w.writerow([c, 0 if c=="Computer Science" else 1])
        for c in CORA_CLASSES:
            w.writerow([c, 2])
    print(f"[OK] classifications.csv written")

    # Write class_hierarchy.csv
    with open(OUTPUT_DIR / "class_hierarchy.csv", "w", newline='') as f:
        w = csv.writer(f)
        w.writerow(["parent_name","child_name"])
        for parent, children in CLASS_HIERARCHY.items():
            for child in children:
                w.writerow([parent, child])
    print(f"[OK] class_hierarchy.csv written")

    # Parse citations
    print("[INFO] Parsing cora.cites ...")
    citations = []
    with open(cites_file) as f:
        for line in f:
            parts = line.strip().split('\t')
            if len(parts) == 2:
                citations.append((parts[0], parts[1]))

    with open(OUTPUT_DIR / "citations.csv", "w", newline='') as f:
        w = csv.writer(f)
        w.writerow(["source_id","target_id"])
        for src, dst in citations:
            w.writerow([src, dst])
    print(f"[OK] citations.csv written ({len(citations)} citations)")

    # Generate synthetic authors (Cora has no author info)
    print("[INFO] Generating synthetic authors ...")
    paper_ids = list(papers.keys())
    num_authors = min(len(paper_ids), 2000)
    authors = {f"AU{i:05d}": make_author_name(i) for i in range(num_authors)}

    with open(OUTPUT_DIR / "authors.csv", "w", newline='') as f:
        w = csv.writer(f)
        w.writerow(["author_id","name"])
        for aid, name in authors.items():
            w.writerow([aid, name])
    print(f"[OK] authors.csv written ({len(authors)} authors)")

    # Assign 1-3 authors per paper
    random.seed(42)
    author_ids = list(authors.keys())
    with open(OUTPUT_DIR / "paper_authors.csv", "w", newline='') as f:
        w = csv.writer(f)
        w.writerow(["paper_id","author_id"])
        for pid in paper_ids:
            n_authors = random.randint(1, 3)
            chosen    = random.sample(author_ids, n_authors)
            for aid in chosen:
                w.writerow([pid, aid])
    print(f"[OK] paper_authors.csv written")
    print("\n[DONE] All CSVs written to ./cora_parsed/")
    print("       Copy them to your Neo4j import directory, then run 02_load_cora_data.cypher")

if __name__ == "__main__":
    ok = download_cora()
    parse_cora()
