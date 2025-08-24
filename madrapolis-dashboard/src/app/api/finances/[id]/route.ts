// src/app/api/finances/[id]/route.ts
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

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const db = await getDb()
  try {
    const finance = await db.get('SELECT * FROM character_finances WHERE id = ?', params.id)
    if (!finance) return NextResponse.json({ error: 'Finance record not found' }, { status: 404 })
    return NextResponse.json(finance)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch finance record' },
      { status: 500 }
    )
  } finally {
    await db.close()
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const db = await getDb()
  try {
    await db.run('DELETE FROM character_finances WHERE id = ?', params.id)
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete finance record' },
      { status: 500 }
    )
  } finally {
    await db.close()
  }
}