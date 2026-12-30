import { DatabaseSync } from "node:sqlite";
export function openRepository(file) {
  const db = new DatabaseSync(file);
  db.exec(
    "CREATE TABLE IF NOT EXISTS merchants(id INTEGER PRIMARY KEY,hash TEXT UNIQUE); CREATE TABLE IF NOT EXISTS payments(id TEXT PRIMARY KEY,owner INTEGER,data TEXT); CREATE TABLE IF NOT EXISTS requests(owner INTEGER,k TEXT,body TEXT,result TEXT,PRIMARY KEY(owner,k))",
  );
  const sql = (s) => db.prepare(s);

  return {
    close: () => db.close(),
    createMerchant(hash, initialPayments = []) {
      db.exec("BEGIN");
      try {
        const { lastInsertRowid } = sql(
          "INSERT INTO merchants(hash) VALUES(?)",
        ).run(hash);
        const insert = sql("INSERT INTO payments VALUES(?,?,?)");
        for (const payment of initialPayments) {
          insert.run(payment.id, lastInsertRowid, JSON.stringify(payment));
        }
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    findMerchant: (hash) =>
      sql("SELECT id FROM merchants WHERE hash=?").get(hash),
    rotate: (owner, hash) =>
      sql("UPDATE merchants SET hash=? WHERE id=?").run(hash, owner),
    find: (owner, id) =>
      JSON.parse(
        sql("SELECT data FROM payments WHERE owner=? AND id=?").get(owner, id)
          ?.data || "null",
      ),
    list: (owner) =>
      sql("SELECT data FROM payments WHERE owner=? ORDER BY rowid DESC")
        .all(owner)
        .map((r) => JSON.parse(r.data)),
    replay: (owner, k) =>
      sql("SELECT * FROM requests WHERE owner=? AND k=?").get(owner, k),
    save(owner, result, k, fingerprint) {
      const data = JSON.stringify(result);
      db.exec("BEGIN");
      try {
        sql("INSERT OR REPLACE INTO payments VALUES(?,?,?)").run(
          result.id,
          owner,
          data,
        );
        sql("INSERT INTO requests VALUES(?,?,?,?)").run(
          owner,
          k,
          fingerprint,
          data,
        );
        db.exec("COMMIT");
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
