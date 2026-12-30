import {mkdirSync} from 'node:fs';
import path from 'node:path';

// Keep the same small statement interface for local SQLite and hosted libSQL.
export function libsqlDatabase(client) {
  const rows = result => result.rows.map(row => Object.fromEntries(
    result.columns.map((column, index) => [column, row[index]])
  ));
  return {
    async exec(sql) {
      await client.executeMultiple(sql.replace(/PRAGMA\s+journal_mode\s*=\s*WAL\s*;/ig, ''));
    },
    prepare(sql) {
      const execute = args => client.execute({sql, args});
      return {
        async get(...args) { return rows(await execute(args))[0]; },
        async all(...args) { return rows(await execute(args)); },
        async run(...args) {
          const result = await execute(args);
          return {changes: result.rowsAffected, lastInsertRowid: Number(result.lastInsertRowid ?? 0)};
        }
      };
    },
    close() { client.close(); }
  };
}

export async function openDatabase(dataDir) {
  const url = process.env.TURSO_DATABASE_URL;
  const token = process.env.TURSO_AUTH_TOKEN;
  const testLocal = process.env.NODE_ENV === 'test' && process.env.SKILLPROOF_TEST_LIBSQL === '1';
  if (url || token || testLocal) {
    const {createClient} = await import('@libsql/client');
    let config;
    if (testLocal) {
      mkdirSync(dataDir, {recursive:true});
      config = {url:'file:'+path.join(dataDir,'libsql-test.db'), intMode:'number'};
    } else {
      if (!url || !token) throw new Error('Both Turso database settings are required.');
      const parsed = new URL(url.replace(/^libsql:/i,'https:'));
      if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.turso.io') || parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== '/') {
        throw new Error('Use the HTTPS or libsql URL of your Turso database.');
      }
      config = {url:parsed.origin, authToken:token, intMode:'number'};
    }
    const client = createClient(config);
    const check = await client.execute('PRAGMA foreign_keys');
    if (Number(check.rows[0]?.[0]) !== 1) {
      client.close();
      throw new Error('The database must enforce foreign keys.');
    }
    return libsqlDatabase(client);
  }
  if (process.env.SKILLPROOF_REMOTE_REQUIRED === '1') {
    throw new Error('Configure the private Turso database settings before starting.');
  }
  mkdirSync(dataDir,{recursive:true});
  const {DatabaseSync} = await import('node:sqlite');
  return new DatabaseSync(path.join(dataDir,'skillproof.db'));
}
