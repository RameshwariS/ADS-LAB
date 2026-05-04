
import { Injectable } from '@angular/core';
import neo4j, { Driver, QueryResult, Session } from 'neo4j-driver';
import { environment } from '../../environments/environment';

export interface Paper {
  paperId: string;
  title:   string;
  year?:   number;
}

export interface CitationPath {
  fromPaper:      string;
  toPaper:        string;
  citationExists: boolean;
  hops:           number | null;
  pathTitles:     string[];
}

export interface ClassificationResult {
  paper:              string;
  classificationPath: string[];
  fullClassification: string;
}

export interface TopCitedPaper {
  paperId:       string;
  title:         string;
  citationCount: number;
}

export interface CoAuthorResult {
  coAuthor:     string;
  sharedPapers: string[];
  collaborations: number;
}

@Injectable({ providedIn: 'root' })
export class Neo4jService {

  private static readonly passwordStorageKey = 'assignment11.neo4j.password';
  private driver: Driver;

  constructor() {
    this.driver = this.createDriver(this.getInitialPassword());
  }

  private createDriver(password: string): Driver {
    return neo4j.driver(
      environment.neo4jUri,
      neo4j.auth.basic(environment.neo4jUser, password)
    );
  }

  private session(): Session {
    return this.driver.session({ database: environment.neo4jDatabase });
  }

  private getInitialPassword(): string {
    const storedPassword = window.localStorage.getItem(Neo4jService.passwordStorageKey);
    return storedPassword || environment.neo4jPassword;
  }

  private savePassword(password: string): void {
    window.localStorage.setItem(Neo4jService.passwordStorageKey, password);
  }

  private isAuthError(error: unknown): boolean {
    const neo4jError = error as { code?: string; message?: string };
    const message = (neo4jError.message ?? '').toLowerCase();

    return neo4jError.code === 'Neo.ClientError.Security.Unauthorized'
      || message.includes('unauthorized')
      || message.includes('authentication failure');
  }

  private async reconnectWithPassword(password: string): Promise<void> {
    await this.driver.close();
    this.savePassword(password);
    this.driver = this.createDriver(password);
  }

  private async askForPassword(): Promise<boolean> {
    const password = window.prompt(
      `Neo4j authentication failed for user "${environment.neo4jUser}". Enter your local Neo4j password:`
    );

    if (password === null) return false;

    await this.reconnectWithPassword(password);
    return true;
  }

  private async runQuery(query: string, params: Record<string, unknown> = {}): Promise<QueryResult> {
    const execute = async (): Promise<QueryResult> => {
      const s = this.session();
      try {
        return await s.run(query, params);
      } finally {
        await s.close();
      }
    };

    try {
      return await execute();
    } catch (error) {
      if (this.isAuthError(error) && await this.askForPassword()) {
        return execute();
      }

      throw error;
    }
  }

  // ─────────────────────────────────────────────
  // Query (a): Citation Path
  // ─────────────────────────────────────────────
  async findCitationPath(paperAId: string, paperBId: string): Promise<CitationPath> {
    const result = await this.runQuery(`
        MATCH (a:Paper {paperId: $paperAId}), (b:Paper {paperId: $paperBId})
        OPTIONAL MATCH path = shortestPath((a)-[:CITES*1..6]->(b))
        RETURN
          a.title                                           AS fromPaper,
          b.title                                           AS toPaper,
          CASE WHEN path IS NULL THEN false ELSE true END   AS citationExists,
          length(path)                                      AS hops,
          [n IN nodes(path) | n.title]                      AS pathTitles
      `, { paperAId, paperBId });

    if (result.records.length === 0) {
      return { fromPaper: paperAId, toPaper: paperBId, citationExists: false, hops: null, pathTitles: [] };
    }
    const r = result.records[0];
    return {
      fromPaper:      r.get('fromPaper')      ?? paperAId,
      toPaper:        r.get('toPaper')        ?? paperBId,
      citationExists: r.get('citationExists') ?? false,
      hops:           r.get('hops') ? r.get('hops').toNumber() : null,
      pathTitles:     r.get('pathTitles')     ?? [],
    };
  }

  // ─────────────────────────────────────────────
  // Query (b): Classification Hierarchy
  // ─────────────────────────────────────────────
  async getClassification(paperId: string): Promise<ClassificationResult | null> {
    const result = await this.runQuery(`
        MATCH (p:Paper {paperId: $paperId})-[:CLASSIFIED_AS]->(leaf:Classification)
        OPTIONAL MATCH path = (root:Classification)-[:HAS_SUBCLASS*0..]->(leaf)
        WHERE NOT ()-[:HAS_SUBCLASS]->(root)
        RETURN
          p.title                                           AS paper,
          [node IN nodes(path) | node.name]                 AS classificationPath,
          reduce(s='', n IN nodes(path) |
            CASE WHEN s='' THEN n.name ELSE s + ' / ' + n.name END
          )                                                 AS fullClassification
        LIMIT 1
      `, { paperId });

    if (result.records.length === 0) return null;
    const r = result.records[0];
    return {
      paper:              r.get('paper'),
      classificationPath: r.get('classificationPath') ?? [],
      fullClassification: r.get('fullClassification') ?? '',
    };
  }

  // ─────────────────────────────────────────────
  // Query (c1): Top Cited Papers
  // ─────────────────────────────────────────────
  async getTopCitedPapers(limit = 10): Promise<TopCitedPaper[]> {
    const result = await this.runQuery(`
        MATCH (p:Paper)<-[:CITES]-(citing:Paper)
        RETURN
          p.paperId   AS paperId,
          p.title     AS title,
          count(citing) AS citationCount
        ORDER BY citationCount DESC
        LIMIT $limit
      `, { limit: neo4j.int(limit) });

    return result.records.map(r => ({
      paperId:       r.get('paperId'),
      title:         r.get('title'),
      citationCount: r.get('citationCount').toNumber(),
    }));
  }

  // ─────────────────────────────────────────────
  // Query (c2): Co-Author Network
  // ─────────────────────────────────────────────
  async getCoAuthors(authorName: string): Promise<CoAuthorResult[]> {
    const result = await this.runQuery(`
        MATCH (me:Author {name: $authorName})-[:WROTE]->(p:Paper)<-[:WROTE]-(coauthor:Author)
        WHERE me <> coauthor
        RETURN
          coauthor.name      AS coAuthor,
          collect(p.title)   AS sharedPapers,
          count(p)           AS collaborations
        ORDER BY collaborations DESC
      `, { authorName });

    return result.records.map(r => ({
      coAuthor:       r.get('coAuthor'),
      sharedPapers:   r.get('sharedPapers'),
      collaborations: r.get('collaborations').toNumber(),
    }));
  }

  // ─────────────────────────────────────────────
  // Search papers by title keyword
  // ─────────────────────────────────────────────
  async searchPapersByTitle(keyword: string): Promise<Paper[]> {
    const result = await this.runQuery(`
        MATCH (p:Paper)
        WHERE toLower(p.title) CONTAINS toLower($keyword)
        RETURN p.paperId AS paperId, p.title AS title, p.year AS year
        LIMIT 20
      `, { keyword });

    return result.records.map(r => ({
      paperId: r.get('paperId'),
      title:   r.get('title'),
      year:    r.get('year') ? r.get('year').toNumber() : undefined,
    }));
  }

  // ─────────────────────────────────────────────
  // List all papers (for dropdown)
  // ─────────────────────────────────────────────
  async listAllPapers(limit = 50): Promise<Paper[]> {
    const result = await this.runQuery(`
        MATCH (p:Paper) RETURN p.paperId AS paperId, p.title AS title
        ORDER BY p.title LIMIT $limit
      `, { limit: neo4j.int(limit) });

    return result.records.map(r => ({
      paperId: r.get('paperId'),
      title:   r.get('title'),
    }));
  }

  // ─────────────────────────────────────────────
  // List papers under a classification
  // ─────────────────────────────────────────────
  async getPapersByClassification(className: string): Promise<Paper[]> {
    const result = await this.runQuery(`
        MATCH (top:Classification {name: $className})
        MATCH (top)-[:HAS_SUBCLASS*0..]->(sub:Classification)
        MATCH (p:Paper)-[:CLASSIFIED_AS]->(sub)
        RETURN p.paperId AS paperId, p.title AS title, sub.name AS subClass
        ORDER BY sub.name, p.title LIMIT 50
      `, { className });

    return result.records.map(r => ({
      paperId: r.get('paperId'),
      title:   r.get('title') + ` [${r.get('subClass')}]`,
    }));
  }

  async closeDriver() {
    await this.driver.close();
  }
}
