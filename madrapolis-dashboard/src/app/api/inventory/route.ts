// src/app/api/inventory/route.ts
import { NextResponse } from 'next/server'
import sqlite3 from 'sqlite3'
import { open } from 'sqlite'

const DB_PATH = "C:\\Users\\frank\\Downloads\\MCP\\madrapolis\\Server\\madrapolis.db"

async function getDb() {
  return open({
    filename: DB_PATH,
    driver: sqlite3.Database
  })
}

export async function GET() {
  const db = await getDb()
  try {
    const items = await db.all('SELECT * FROM inventory_items')
    return NextResponse.json(items)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch inventory' },
      { status: 500 }
    )
  } finally {
    await db.close()
  }
}

export async function POST(request: Request) {
  const db = await getDb()
  try {
    const item = await request.json()
    const result = await db.run(
      `INSERT INTO inventory_items (id, character_id, item_name, category, 
        quantity, value, condition, is_essential, location, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [item.id, item.character_id, item.item_name, item.category,
       item.quantity, item.value, item.condition,
       item.is_essential ? 1 : 0, item.location, item.notes]
    )
    return NextResponse.json({ id: result.lastID })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create inventory item' },
      { status: 500 }
    )
  } finally {
    await db.close()
  }
}

export async function PUT(request: Request) {
  const db = await getDb()
  try {
    const item = await request.json()
    await db.run(
      `UPDATE inventory_items SET character_id = ?, item_name = ?, category = ?,
       quantity = ?, value = ?, condition = ?, is_essential = ?, location = ?,
       notes = ? WHERE id = ?`,
      [item.character_id, item.item_name, item.category, item.quantity,
       item.value, item.condition, item.is_essential ? 1 : 0,
       item.location, item.notes, item.id]
    )
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update inventory item' },
      { status: 500 }
    )
  } finally {
    await db.close()
  }
}