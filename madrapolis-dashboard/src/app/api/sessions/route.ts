// src/app/api/scenarios/route.ts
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
    const scenarios = await db.all('SELECT * FROM scenarios')
    return NextResponse.json(scenarios)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch scenarios' },
      { status: 500 }
    )
  } finally {
    await db.close()
  }
}

export async function POST(request: Request) {
  const db = await getDb()
  try {
    const scenario = await request.json()
    const result = await db.run(
      `INSERT INTO scenarios (id, type, title, description, difficulty, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [scenario.id, scenario.type, scenario.title, scenario.description,
       scenario.difficulty, scenario.status]
    )
    return NextResponse.json({ id: result.lastID })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create scenario' },
      { status: 500 }
    )
  } finally {
    await db.close()
  }
}

export async function PUT(request: Request) {
  const db = await getDb()
  try {
    const scenario = await request.json()
    await db.run(
      `UPDATE scenarios SET type = ?, title = ?, description = ?,
       difficulty = ?, status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [scenario.type, scenario.title, scenario.description,
       scenario.difficulty, scenario.status, scenario.id]
    )
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update scenario' },
      { status: 500 }
    )
  } finally {
    await db.close()
  }
}