# ⚡ Quick Start Cheatsheet – Assignment 11 (Demo Day)

## 5-Minute Setup (Sample Data)

```bash
# 1. Start Neo4j (Neo4j Desktop: click Start button)
#    OR via terminal:
neo4j start

# 2. Open Neo4j Browser
open http://localhost:7474
# Login: neo4j / <your-password>

# 3. Paste & run schema
# → Copy contents of neo4j-scripts/01_schema_constraints.cypher

# 4. Load sample data
# → Copy contents of neo4j-scripts/04_sample_data.cypher

# 5. Run Angular
cd angular-app
npm install          # first time only
ng serve             # starts at http://localhost:4200
```

When the Angular page first talks to Neo4j, enter the same password you used
for `http://localhost:7474`. The app saves it in browser local storage for this
assignment demo.

## Demo Queries to Show Examiner

### In Neo4j Browser:

```cypher
-- Show all nodes
MATCH (n) RETURN n LIMIT 30

-- Query (a): Find citation path
MATCH path = shortestPath(
  (a:Paper {paperId:'P013'})-[:CITES*1..6]->(b:Paper {paperId:'P006'})
)
RETURN [n IN nodes(path) | n.title] AS chain, length(path) AS hops

-- Query (b): Classification hierarchy
MATCH (p:Paper {paperId:'P007'})-[:CLASSIFIED_AS]->(leaf:Classification)
MATCH path = (root:Classification)-[:HAS_SUBCLASS*0..]->(leaf)
WHERE NOT ()-[:HAS_SUBCLASS]->(root)
RETURN reduce(s='', n IN nodes(path) | 
  CASE WHEN s='' THEN n.name ELSE s + ' / ' + n.name END
) AS fullClassification

-- Query (c): Top cited papers
MATCH (p:Paper)<-[:CITES]-(c:Paper)
RETURN p.title, count(c) AS citations
ORDER BY citations DESC LIMIT 5
```

### In Angular App (http://localhost:4200):

| Tab | Input | Expected Output |
|-----|-------|----------------|
| Citation Path | A=`P002`, B=`P001` | Direct citation, 1 hop |
| Citation Path | A=`P013`, B=`P006` | Indirect via P011, 2 hops |
| Classification | ID=`P007` | CS / Machine Learning / Neural Networks |
| Search Papers | keyword=`neural` | Lists neural network papers |
| Top Cited | N=10 | P001 at top |

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `The client is unauthorized due to authentication failure` | Enter the correct Neo4j password when prompted, or clear browser local storage and try again |
| Angular can't connect to Neo4j | Ensure Neo4j is running and Bolt is available at `bolt://localhost:7687` |
| `ECONNREFUSED bolt://localhost:7687` | Neo4j not started, or wrong port |
| `npm install` fails | Run `npm install --legacy-peer-deps` |
| No data in queries | Re-run `04_sample_data.cypher` |
| `ng: command not found` | Run `npm install -g @angular/cli` |
