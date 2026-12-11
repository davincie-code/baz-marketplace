#!/bin/sh
npm init -y
npm install pg
node -e "
const { Client } = require('pg');
async function test() {
  const client = new Client('postgresql://baz:baz_dev_password@baz_postgres:5432/baz');
  try {
    await client.connect();
    const result = await client.query('SELECT 1');
    console.log('Success:', result.rows);
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await client.end();
  }
}
test();
"