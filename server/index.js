import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: false,
  })
);

// Serve your custom images directory so the browser can fetch them
// Update this path if you move your local images directory
app.use('/custom-images', express.static('/Users/svojasa/Desktop/Sem 5/DBMS/miniproject/images'));

// MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'FoodDeliverySystem',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  multipleStatements: false,
});

// Helper to run queries safely
async function query(sql, params) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

// Ensure optional columns exist
async function ensureSchema() {
  // Add Food.InStock if missing
  const rows = await query(
    `SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Food' AND COLUMN_NAME = 'InStock'`
  );
  if (!rows[0] || rows[0].cnt === 0) {
    await query(`ALTER TABLE Food ADD COLUMN InStock BOOLEAN DEFAULT TRUE`);
  }
}

ensureSchema().catch((e) => console.error('Schema ensure failed:', e.message));

app.get('/api/health', async (req, res) => {
  try {
    await query('SELECT 1');
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// ---------- Restaurants ----------
const SERVER_BASE = process.env.SERVER_PUBLIC_BASE || 'http://localhost:4000';
function imageForRestaurant(name = '') {
  const n = name.toLowerCase();
  if (n.includes('spice villa')) return `${SERVER_BASE}/custom-images/spice.jpeg`;
  if (n.includes('green garden') || n.includes('green salad')) return `${SERVER_BASE}/custom-images/Znw3lZbWFbowe4bJ_Untitleddesign-5-.jpg.avif`;
  if (n.includes('pizza hub')) return `${SERVER_BASE}/custom-images/688b48a128c5ed2b5e2f4a14_1753958561150.jpg`;
  if (n.includes('biryani corner')) return `${SERVER_BASE}/custom-images/images.jpeg`;
  return '/images/placeholder.svg';
}

app.get('/api/restaurants', async (req, res) => {
  try {
    const rows = await query('SELECT restaurantid, Name, Address, OpeningHours FROM Restaurant');
    const data = rows.map((r) => ({
      id: String(r.restaurantid),
      name: r.Name,
      description: r.Address || 'Restaurant',
      image: imageForRestaurant(r.Name || ''),
      rating: 4.5,
      delivery_time: '30-40 min',
      cuisine: 'Mixed',
      openingHours: r.OpeningHours,
    }));
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/restaurants/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query('SELECT restaurantid, Name, Address, OpeningHours FROM Restaurant WHERE restaurantid = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Restaurant not found' });
    const r = rows[0];
    res.json({
      id: String(r.restaurantid),
      name: r.Name,
      description: r.Address || 'Restaurant',
      image: imageForRestaurant(r.Name || ''),
      rating: 4.5,
      delivery_time: '30-40 min',
      cuisine: 'Mixed',
      openingHours: r.OpeningHours,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ---------- Foods ----------
function imageForFood(name = '') {
  const n = name.toLowerCase();
  const map = [
    // Custom local images first
    ['chicken tikka', `${SERVER_BASE}/custom-images/Chicken-Tikka-Kebab-Skewers-2-1600-720x405.jpg`],
    ['dal makhani', `${SERVER_BASE}/custom-images/Dal-Makhani-Blog-500x500.jpg`],
    ['veg pulao', `${SERVER_BASE}/custom-images/Veg-Pulao-2.jpg`],

    // Existing defaults
    ['margherita', '/images/margherita.jpg'],
    ['pepperoni', '/images/pepperoni.jpg'],
    ['veggie', '/images/veggie-pizza.jpg'],
    ['bbq chicken', '/images/bbq-chicken.jpg'],
    ['four cheese', '/images/four-cheese.jpg'],
    ['cheeseburger', '/images/cheeseburger.jpg'],
    ['double', '/images/double-burger.jpg'],
    ['veggie burger', '/images/veggie-burger.jpg'],
    ['bacon', '/images/bacon-burger.jpg'],
    ['chicken burger', '/images/chicken-burger.jpg'],
    ['california roll', '/images/california-roll.jpg'],
    ['salmon nigiri', '/images/salmon-nigiri.jpg'],
    ['spicy tuna', '/images/spicy-tuna.jpg'],
    ['dragon roll', '/images/dragon-roll.jpg'],
    ['sashimi', '/images/sashimi.jpg'],
    ['butter chicken', '/images/butter-chicken.jpg'],
    ['tandoori', '/images/tandoori.jpg'],
    ['paneer', '/images/paneer-tikka.jpg'],
    ['biryani', '/images/biryani.jpg'],
    ['naan', '/images/naan.jpg'],
  ];
  for (const [k, v] of map) if (n.includes(k)) return v;
  return '/images/placeholder.svg';
}

app.get('/api/restaurants/:id/foods', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query(
      'SELECT ID, Name, Ingredients, Price, Category, COALESCE(InStock, TRUE) AS InStock FROM Food WHERE restaurantid = ?',
      [id]
    );
    const data = rows.map((f) => ({
      id: String(f.ID),
      restaurant_id: String(id),
      name: f.Name,
      description: f.Ingredients || '',
      price: Number(f.Price || 0),
      image: imageForFood(f.Name || ''),
      category: f.Category || 'Food',
      inStock: !!f.InStock,
    }));
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ---------- Auth ----------
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const rows = await query(
      `SELECT c.Customer_id, c.Username, e.Email
       FROM Customer c
       JOIN Customer_Email e ON e.Customer_id = c.Customer_id
       WHERE e.Email = ? AND c.Password = ?
       LIMIT 1`,
      [email, password]
    );
    if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
    const u = rows[0];
    res.json({ id: String(u.Customer_id), email: u.Email, name: u.Username, created_at: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/auth/signup', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { name, email, password, landmark, floor_no, area, street } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });

    await conn.beginTransaction();

    const [exists] = await conn.query(
      `SELECT 1 FROM Customer_Email WHERE Email = ? LIMIT 1`,
      [email]
    );
    if (exists.length > 0) {
      await conn.rollback();
      return res.status(409).json({ error: 'Email already exists' });
    }

    const [result] = await conn.query(
      `INSERT INTO Customer (Username, Password) VALUES (?, ?)`,
      [name, password]
    );
    const customerId = result.insertId;

    await conn.query(
      `INSERT INTO Customer_Email (Email, Customer_id) VALUES (?, ?)`,
      [email, customerId]
    );

    // Ensure address table exists then insert
    await conn.query(`CREATE TABLE IF NOT EXISTS Customer_Address (
      Customer_id INT NOT NULL,
      landmark VARCHAR(100),
      floor_no VARCHAR(20),
      area VARCHAR(100),
      street VARCHAR(100),
      PRIMARY KEY (Customer_id),
      FOREIGN KEY (Customer_id) REFERENCES Customer(Customer_id)
        ON DELETE CASCADE ON UPDATE CASCADE
    )`);

    await conn.query(
      `INSERT INTO Customer_Address (Customer_id, landmark, floor_no, area, street) VALUES (?, ?, ?, ?, ?)`,
      [customerId, landmark || null, floor_no || null, area || null, street || null]
    );

    await conn.commit();
    res.status(201).json({ id: String(customerId), email, name, created_at: new Date().toISOString() });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

// ---------- Orders ----------
app.post('/api/orders', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { customer_id, restaurant_id, landmark, floor_no, area, street, food_ids } = req.body;
    if (!customer_id || !restaurant_id || !Array.isArray(food_ids) || food_ids.length === 0) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate all foods belong to restaurant
    const [foods] = await conn.query(
      `SELECT ID FROM Food WHERE restaurantid = ? AND COALESCE(InStock, TRUE) = TRUE AND ID IN (${food_ids.map(() => '?').join(',')})`,
      [restaurant_id, ...food_ids]
    );
    if (foods.length !== food_ids.length) {
      return res.status(400).json({ error: 'One or more food items are invalid or out of stock for this restaurant' });
    }

    await conn.beginTransaction();

    const [orderRes] = await conn.query(
      `INSERT INTO Orders (Price, Customer_id, restaurantid, landmark, floor_no, area, street)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [0, customer_id, restaurant_id, landmark || null, floor_no || null, area || null, street || null]
    );
    const orderId = orderRes.insertId;

    // Insert items
    for (const fid of food_ids) {
      await conn.query(`INSERT INTO Customer_Orders_Food (order_id, food_id) VALUES (?, ?)`, [orderId, fid]);
    }

    await conn.commit();

    const [orderRows] = await conn.query(`SELECT * FROM Orders WHERE Order_id = ?`, [orderId]);
    res.status(201).json(orderRows[0]);
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

app.get('/api/customers/:id/orders', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await query(
      `SELECT o.Order_id, o.Price, r.Name AS Restaurant, o.area, o.street
       FROM Orders o JOIN Restaurant r ON o.restaurantid = r.restaurantid
       WHERE o.Customer_id = ?`,
      [id]
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ---------- Payments ----------
app.post('/api/payments', async (req, res) => {
  try {
    const { order_id, customer_id, type } = req.body;
    if (!order_id || !customer_id || !type) return res.status(400).json({ error: 'Missing fields' });
    // Let trigger correct the price
    await query(`CALL sp_make_payment(?, ?, ?, ?)`, [0, order_id, type, customer_id]);
    const rows = await query(`SELECT * FROM Payment WHERE Order_id = ? ORDER BY Payment_id DESC LIMIT 1`, [order_id]);
    res.status(201).json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ---------- Admin ----------
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const rows = await query(
      `SELECT a.Admin_id, a.Username, e.Email
       FROM Admin a
       JOIN Admin_Email e ON e.Admin_id = a.Admin_id
       WHERE e.Email = ? AND a.Password = ?
       LIMIT 1`,
      [email, password]
    );
    if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
    const a = rows[0];
    res.json({ id: String(a.Admin_id), email: a.Email, name: a.Username });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/admin/restaurants/:id/foods', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, isNonVeg, ingredients, price } = req.body;
    if (!name || price == null) return res.status(400).json({ error: 'Name and price are required' });
    const result = await query(
      `INSERT INTO Food (Name, Category, isNonVeg, Ingredients, restaurantid, Price)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, category || null, !!isNonVeg, ingredients || null, id, price]
    );
    const [row] = await query(`SELECT * FROM Food WHERE ID = ?`, [result.insertId]);
    res.status(201).json(row);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/admin/foods/:foodId', async (req, res) => {
  try {
    const { foodId } = req.params;
    await query(`DELETE FROM Food WHERE ID = ?`, [foodId]);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.patch('/api/admin/foods/:foodId', async (req, res) => {
  try {
    const { foodId } = req.params;
    const { price, inStock } = req.body;
    const sets = [];
    const params = [];
    if (price !== undefined) { sets.push('Price = ?'); params.push(price); }
    if (inStock !== undefined) { sets.push('InStock = ?'); params.push(!!inStock); }
    if (sets.length === 0) return res.status(400).json({ error: 'No fields to update' });
    params.push(foodId);
    await query(`UPDATE Food SET ${sets.join(', ')} WHERE ID = ?`, params);
    const [row] = await query(`SELECT ID, Name, Ingredients, Price, Category, COALESCE(InStock, TRUE) AS InStock FROM Food WHERE ID = ?`, [foodId]);
    res.json(row);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
