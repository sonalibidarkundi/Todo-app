import sonu from './conn.mjs';

async function createTable() {
  try {
    await sonu.execute('CREATE TABLE IF NOT EXISTS todos (id BIGINT PRIMARY KEY, text VARCHAR(255) NOT NULL, completed BOOLEAN DEFAULT FALSE)');
    console.log('Todos table created successfully');
  } catch (error) {
    console.error('Error creating table:', error);
  } finally {
    process.exit();
  }
}

createTable();
