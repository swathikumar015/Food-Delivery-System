import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

async function run() {
  const pool = await mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'FoodDeliverySystem',
    waitForConnections: true,
  });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Restaurant 1 (Pizza Hub in your DB has id 3, but we use actual existing IDs)
    // We will map: 1: Spice Villa -> Indian, 2: Green Garden -> Salads, 3: Pizza Hub -> Pizza, 4: Biryani Corner -> Indian

    const foods = [
      // Restaurant 3 - Pizza Hub
      { name: 'Margherita Pizza', cat: 'Pizza', nonveg: 0, ing: 'Cheese, Tomato, Dough', rid: 3, price: 220.0 },
      { name: 'Pepperoni Delight', cat: 'Pizza', nonveg: 1, ing: 'Pepperoni, Cheese, Dough', rid: 3, price: 260.0 },
      { name: 'Vegetarian Supreme', cat: 'Pizza', nonveg: 0, ing: 'Veggies, Cheese, Dough', rid: 3, price: 240.0 },
      { name: 'BBQ Chicken Pizza', cat: 'Pizza', nonveg: 1, ing: 'Chicken, BBQ Sauce, Cheese', rid: 3, price: 280.0 },
      { name: 'Four Cheese', cat: 'Pizza', nonveg: 0, ing: 'Mozzarella, Parmesan, Gorgonzola, Ricotta', rid: 3, price: 290.0 },

      // Restaurant 2 - Green Garden (we'll add salads/starters)
      { name: 'California Roll', cat: 'Sushi', nonveg: 0, ing: 'Crab, avocado, cucumber', rid: 2, price: 200.0 },
      { name: 'Salmon Nigiri Set', cat: 'Sushi', nonveg: 1, ing: 'Salmon, rice', rid: 2, price: 280.0 },
      { name: 'Spicy Tuna Roll', cat: 'Sushi', nonveg: 1, ing: 'Tuna, spicy mayo', rid: 2, price: 240.0 },
      { name: 'Dragon Roll', cat: 'Sushi', nonveg: 1, ing: 'Eel, avocado', rid: 2, price: 320.0 },
      { name: 'Sashimi Platter', cat: 'Sushi', nonveg: 1, ing: 'Assorted fish', rid: 2, price: 350.0 },

      // Restaurant 4 - Biryani Corner
      { name: 'Butter Chicken', cat: 'Main Course', nonveg: 1, ing: 'Chicken, butter, tomato', rid: 4, price: 300.0 },
      { name: 'Tandoori Chicken', cat: 'Tandoor', nonveg: 1, ing: 'Chicken, spices', rid: 4, price: 320.0 },
      { name: 'Paneer Tikka Masala', cat: 'Vegetarian', nonveg: 0, ing: 'Paneer, spices', rid: 4, price: 260.0 },
      { name: 'Biryani', cat: 'Rice', nonveg: 1, ing: 'Rice, meat, spices', rid: 4, price: 280.0 },
      { name: 'Garlic Naan', cat: 'Bread', nonveg: 0, ing: 'Flour, garlic, butter', rid: 4, price: 60.0 },

      // Restaurant 1 - Spice Villa (add a few)
      { name: 'Dal Makhani', cat: 'Main Course', nonveg: 0, ing: 'Black lentils, butter, cream', rid: 1, price: 220.0 },
      { name: 'Veg Pulao', cat: 'Rice', nonveg: 0, ing: 'Rice, vegetables, spices', rid: 1, price: 180.0 },
      { name: 'Chicken Tikka', cat: 'Tandoor', nonveg: 1, ing: 'Chicken, yogurt, spices', rid: 1, price: 300.0 },
    ];

    for (const f of foods) {
      // insert if not exists by name+restaurant
      const [rows] = await conn.query(
        'SELECT ID FROM Food WHERE Name = ? AND restaurantid = ? LIMIT 1',
        [f.name, f.rid]
      );
      if (rows.length === 0) {
        await conn.query(
          'INSERT INTO Food (Name, Category, isNonVeg, Ingredients, restaurantid, Price) VALUES (?, ?, ?, ?, ?, ?)',
          [f.name, f.cat, f.nonveg, f.ing, f.rid, f.price]
        );
      }
    }

    await conn.commit();
    console.log('Seed completed');
  } catch (e) {
    await (await conn).rollback();
    console.error('Seed failed:', e.message);
    process.exitCode = 1;
  } finally {
    conn.release();
  }
}

run();
