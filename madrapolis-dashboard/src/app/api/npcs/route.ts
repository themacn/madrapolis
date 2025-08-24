// src/app/api/npcs/route.ts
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
   const npcs = await db.all('SELECT * FROM npcs')
   return NextResponse.json(npcs)
 } catch (error) {
   return NextResponse.json(
     { error: error instanceof Error ? error.message : 'Failed to fetch NPCs' },
     { status: 500 }
   )
 } finally {
   await db.close()
 }
}

export async function POST(request: Request) {
 const db = await getDb()
 try {
   const npc = await request.json()
   const result = await db.run(
     `INSERT INTO npcs (id, name, full_name, age, occupation, faction, 
       social_class, political_leaning, current_location, personality_traits, background)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
     [npc.id, npc.name, npc.full_name, npc.age, npc.occupation, npc.faction,
      npc.social_class, npc.political_leaning, npc.current_location,
      JSON.stringify(npc.personality_traits), npc.background]
   )
   return NextResponse.json({ id: result.lastID })
 } catch (error) {
   return NextResponse.json(
     { error: error instanceof Error ? error.message : 'Failed to create NPC' },
     { status: 500 }
   )
 } finally {
   await db.close()
 }
}

export async function PUT(request: Request) {
 const db = await getDb()
 try {
   const npc = await request.json()
   await db.run(
     `UPDATE npcs SET name = ?, full_name = ?, age = ?, occupation = ?,
      faction = ?, social_class = ?, political_leaning = ?, current_location = ?,
      personality_traits = ?, background = ? WHERE id = ?`,
     [npc.name, npc.full_name, npc.age, npc.occupation, npc.faction,
      npc.social_class, npc.political_leaning, npc.current_location,
      JSON.stringify(npc.personality_traits), npc.background, npc.id]
   )
   return NextResponse.json({ success: true })
 } catch (error) {
   return NextResponse.json(
     { error: error instanceof Error ? error.message : 'Failed to update NPC' },
     { status: 500 }
   )
 } finally {
   await db.close()
 }
}