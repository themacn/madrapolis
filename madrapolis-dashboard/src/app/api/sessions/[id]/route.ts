// src/app/api/sessions/route.ts
import { NextResponse } from 'next/server';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { v4 as uuidv4 } from 'uuid';

const DB_PATH = "C:\\Users\\frank\\Downloads\\MCP\\madrapolis\\Server\\madrapolis.db";

async function getDb() {
  return open({
    filename: DB_PATH,
    driver: sqlite3.Database
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const playerName = searchParams.get('playerName');

  if (!playerName) {
    return NextResponse.json(
      { error: 'Player name is required' }, 
      { status: 400 }
    );
  }

  const db = await getDb();
  try {
    const session = await db.get(
      'SELECT * FROM game_sessions WHERE player_name = ? ORDER BY start_time DESC LIMIT 1', 
      playerName
    );
    
    return NextResponse.json(session || null);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch session' }, 
      { status: 500 }
    );
  } finally {
    await db.close();
  }
}

export async function POST(request: Request) {
  const db = await getDb();
  try {
    const { player_name } = await request.json();
    
    const sessionId = uuidv4();
    await db.run(
      `INSERT INTO game_sessions (id, player_name, start_time, last_saved, game_state) 
       VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, ?)`,
      [sessionId, player_name, JSON.stringify({})]
    );

    return NextResponse.json({ 
      id: sessionId, 
      player_name,
      message: 'Session created successfully' 
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create session' }, 
      { status: 500 }
    );
  } finally {
    await db.close();
  }
}