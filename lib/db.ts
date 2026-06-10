import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  db = new Database(path.join(DATA_DIR, "macropilot.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS foods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT,
      serving_size REAL NOT NULL DEFAULT 1,
      serving_unit TEXT NOT NULL DEFAULT 'serving',
      calories REAL NOT NULL,
      protein REAL NOT NULL DEFAULT 0,
      carbs REAL NOT NULL DEFAULT 0,
      fat REAL NOT NULL DEFAULT 0,
      is_custom INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS diary_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      meal TEXT NOT NULL CHECK (meal IN ('breakfast','lunch','dinner','snacks')),
      food_id INTEGER NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
      servings REAL NOT NULL DEFAULT 1
    );
    CREATE INDEX IF NOT EXISTS idx_diary_date ON diary_entries(date);

    CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      calories REAL NOT NULL,
      protein REAL NOT NULL,
      carbs REAL NOT NULL,
      fat REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS weights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      weight REAL NOT NULL
    );
  `);

  db.prepare(
    `INSERT OR IGNORE INTO goals (id, calories, protein, carbs, fat)
     VALUES (1, 2000, 150, 200, 65)`
  ).run();

  seedFoods(db);
  return db;
}

function seedFoods(db: Database.Database) {
  const count = (
    db.prepare("SELECT COUNT(*) AS n FROM foods").get() as { n: number }
  ).n;
  if (count > 0) return;

  // name, brand, serving_size, serving_unit, calories, protein, carbs, fat
  const foods: [string, string | null, number, string, number, number, number, number][] = [
    ["Chicken Breast, Grilled", null, 100, "g", 165, 31, 0, 3.6],
    ["Chicken Thigh, Roasted", null, 100, "g", 209, 26, 0, 10.9],
    ["Ground Beef, 90% Lean, Cooked", null, 100, "g", 217, 26, 0, 12],
    ["Ground Turkey, 93% Lean, Cooked", null, 100, "g", 213, 27, 0, 11],
    ["Salmon, Atlantic, Baked", null, 100, "g", 206, 22, 0, 12],
    ["Tuna, Canned in Water", null, 100, "g", 116, 26, 0, 0.8],
    ["Tilapia, Baked", null, 100, "g", 128, 26, 0, 2.7],
    ["Shrimp, Cooked", null, 100, "g", 99, 24, 0.2, 0.3],
    ["Pork Tenderloin, Roasted", null, 100, "g", 143, 26, 0, 3.5],
    ["Sirloin Steak, Grilled", null, 100, "g", 212, 29, 0, 10],
    ["Egg, Large, Whole", null, 1, "egg", 72, 6.3, 0.4, 4.8],
    ["Egg White, Large", null, 1, "egg white", 17, 3.6, 0.2, 0.1],
    ["Tofu, Firm", null, 100, "g", 144, 17, 3, 9],
    ["Tempeh", null, 100, "g", 192, 20, 8, 11],
    ["Black Beans, Cooked", null, 100, "g", 132, 8.9, 24, 0.5],
    ["Chickpeas, Cooked", null, 100, "g", 164, 8.9, 27, 2.6],
    ["Lentils, Cooked", null, 100, "g", 116, 9, 20, 0.4],
    ["White Rice, Cooked", null, 100, "g", 130, 2.7, 28, 0.3],
    ["Brown Rice, Cooked", null, 100, "g", 112, 2.3, 24, 0.8],
    ["Quinoa, Cooked", null, 100, "g", 120, 4.4, 21, 1.9],
    ["Pasta, Cooked", null, 100, "g", 158, 5.8, 31, 0.9],
    ["Whole Wheat Bread", null, 1, "slice", 81, 4, 14, 1.1],
    ["White Bread", null, 1, "slice", 75, 2.6, 14, 1],
    ["Bagel, Plain", null, 1, "bagel", 277, 11, 55, 1.4],
    ["Flour Tortilla, 8 inch", null, 1, "tortilla", 144, 4, 24, 3.5],
    ["Oatmeal, Cooked with Water", null, 1, "cup", 166, 5.9, 28, 3.6],
    ["Rolled Oats, Dry", null, 40, "g", 152, 5.3, 27, 2.6],
    ["Sweet Potato, Baked", null, 100, "g", 90, 2, 21, 0.2],
    ["Potato, Baked with Skin", null, 100, "g", 93, 2.5, 21, 0.1],
    ["Cereal, Corn Flakes", null, 1, "cup", 100, 2, 24, 0],
    ["Granola", null, 50, "g", 226, 5, 32, 9],
    ["Milk, 2%", null, 1, "cup", 122, 8.1, 12, 4.8],
    ["Milk, Whole", null, 1, "cup", 149, 7.7, 12, 8],
    ["Milk, Skim", null, 1, "cup", 83, 8.3, 12, 0.2],
    ["Almond Milk, Unsweetened", null, 1, "cup", 37, 1.4, 1.4, 2.7],
    ["Greek Yogurt, Plain, Nonfat", null, 170, "g", 100, 17, 6, 0.7],
    ["Greek Yogurt, Plain, Whole Milk", null, 170, "g", 165, 15, 6.8, 8.5],
    ["Cottage Cheese, 2%", null, 113, "g", 92, 12, 5, 2.5],
    ["Cheddar Cheese", null, 28, "g", 113, 6.4, 0.9, 9.3],
    ["Mozzarella, Part Skim", null, 28, "g", 72, 6.9, 0.8, 4.5],
    ["Cream Cheese", null, 28, "g", 99, 1.7, 1.6, 9.8],
    ["Butter", null, 1, "tbsp", 102, 0.1, 0, 11.5],
    ["Olive Oil", null, 1, "tbsp", 119, 0, 0, 13.5],
    ["Coconut Oil", null, 1, "tbsp", 117, 0, 0, 13.6],
    ["Peanut Butter", null, 2, "tbsp", 188, 8, 6.3, 16],
    ["Almond Butter", null, 2, "tbsp", 196, 6.7, 6, 17.8],
    ["Almonds", null, 28, "g", 164, 6, 6.1, 14.2],
    ["Walnuts", null, 28, "g", 185, 4.3, 3.9, 18.5],
    ["Cashews", null, 28, "g", 157, 5.2, 8.6, 12.4],
    ["Avocado", null, 0.5, "avocado", 161, 2, 8.5, 14.7],
    ["Banana, Medium", null, 1, "banana", 105, 1.3, 27, 0.4],
    ["Apple, Medium", null, 1, "apple", 95, 0.5, 25, 0.3],
    ["Orange, Medium", null, 1, "orange", 62, 1.2, 15, 0.2],
    ["Strawberries", null, 1, "cup", 49, 1, 12, 0.5],
    ["Blueberries", null, 1, "cup", 84, 1.1, 21, 0.5],
    ["Grapes", null, 1, "cup", 104, 1.1, 27, 0.2],
    ["Watermelon", null, 1, "cup", 46, 0.9, 11.5, 0.2],
    ["Mango", null, 1, "cup", 99, 1.4, 25, 0.6],
    ["Pineapple", null, 1, "cup", 82, 0.9, 22, 0.2],
    ["Broccoli, Steamed", null, 100, "g", 35, 2.4, 7.2, 0.4],
    ["Spinach, Raw", null, 100, "g", 23, 2.9, 3.6, 0.4],
    ["Kale, Raw", null, 100, "g", 35, 2.9, 4.4, 1.5],
    ["Carrots, Raw", null, 100, "g", 41, 0.9, 9.6, 0.2],
    ["Bell Pepper, Raw", null, 100, "g", 31, 1, 6, 0.3],
    ["Cucumber, Raw", null, 100, "g", 15, 0.7, 3.6, 0.1],
    ["Tomato, Raw", null, 100, "g", 18, 0.9, 3.9, 0.2],
    ["Onion, Raw", null, 100, "g", 40, 1.1, 9.3, 0.1],
    ["Mushrooms, Raw", null, 100, "g", 22, 3.1, 3.3, 0.3],
    ["Green Beans, Cooked", null, 100, "g", 35, 1.9, 7.9, 0.3],
    ["Corn, Sweet, Cooked", null, 100, "g", 96, 3.4, 21, 1.5],
    ["Asparagus, Cooked", null, 100, "g", 22, 2.4, 4.1, 0.2],
    ["Zucchini, Cooked", null, 100, "g", 17, 1.1, 3.1, 0.4],
    ["Hummus", null, 2, "tbsp", 70, 2, 4, 5],
    ["Protein Powder, Whey", null, 1, "scoop", 120, 24, 3, 1.5],
    ["Protein Bar", null, 1, "bar", 200, 20, 21, 7],
    ["Dark Chocolate, 70%", null, 28, "g", 170, 2.2, 13, 12],
    ["Ice Cream, Vanilla", null, 0.5, "cup", 137, 2.3, 16, 7.3],
    ["Potato Chips", null, 28, "g", 152, 2, 15, 9.8],
    ["Tortilla Chips", null, 28, "g", 138, 2.2, 19, 6.2],
    ["Pretzels", null, 28, "g", 108, 2.6, 22.5, 0.8],
    ["Popcorn, Air Popped", null, 1, "cup", 31, 1, 6.2, 0.4],
    ["Pizza, Cheese", null, 1, "slice", 285, 12, 36, 10],
    ["Hamburger, Fast Food", null, 1, "burger", 354, 17, 30, 19],
    ["French Fries, Medium", null, 1, "serving", 365, 4, 48, 17],
    ["Burrito, Chicken", null, 1, "burrito", 510, 27, 66, 15],
    ["Sushi Roll, California", null, 6, "pieces", 255, 9, 38, 7],
    ["Caesar Salad with Chicken", null, 1, "bowl", 392, 30, 13, 25],
    ["Chicken Noodle Soup", null, 1, "cup", 62, 3.2, 7.4, 2.3],
    ["Coffee, Black", null, 1, "cup", 2, 0.3, 0, 0],
    ["Latte, 2% Milk", null, 16, "fl oz", 190, 12, 18, 7],
    ["Orange Juice", null, 1, "cup", 112, 1.7, 26, 0.5],
    ["Soda, Cola", null, 12, "fl oz", 140, 0, 39, 0],
    ["Beer, Regular", null, 12, "fl oz", 153, 1.6, 12.6, 0],
    ["Red Wine", null, 5, "fl oz", 125, 0.1, 3.8, 0],
    ["Honey", null, 1, "tbsp", 64, 0.1, 17.3, 0],
    ["Maple Syrup", null, 1, "tbsp", 52, 0, 13.4, 0],
    ["Ketchup", null, 1, "tbsp", 17, 0.2, 4.5, 0],
    ["Mayonnaise", null, 1, "tbsp", 94, 0.1, 0.1, 10.3],
    ["Ranch Dressing", null, 2, "tbsp", 129, 0.4, 1.8, 13.4],
    ["Salsa", null, 2, "tbsp", 9, 0.5, 2, 0.1],
  ];

  const insert = db.prepare(
    `INSERT INTO foods (name, brand, serving_size, serving_unit, calories, protein, carbs, fat, is_custom)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`
  );
  const insertAll = db.transaction(() => {
    for (const f of foods) insert.run(...f);
  });
  insertAll();
}
