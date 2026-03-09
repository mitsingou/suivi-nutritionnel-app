import * as SQLite from "expo-sqlite";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync("suivi_nutritionnel.db");
  }

  return dbPromise;
}

export async function initDatabase() {
  const db = await getDb();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS meals (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS meal_foods (
      id TEXT PRIMARY KEY NOT NULL,
      meal_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      brands TEXT,
      image_url TEXT,
      nutriscore_grade TEXT,
      calories REAL DEFAULT 0,
      proteins REAL DEFAULT 0,
      carbs REAL DEFAULT 0,
      fat REAL DEFAULT 0,
      FOREIGN KEY (meal_id) REFERENCES meals(id) ON DELETE CASCADE
    );
  `);
}
