// src/app/api/missions/route.ts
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
   const missions = await db.all('SELECT * FROM mission_objectives')
   return NextResponse.json(missions)
 } catch (error) {
   return NextResponse.json(
     { error: error instanceof Error ? error.message : 'Failed to fetch missions' },
     { status: 500 }
   )
 } finally {
   await db.close()
 }
}

export async function POST(request: Request) {
 const db = await getDb()
 try {
   const mission = await request.json()
   const result = await db.run(
     `INSERT INTO mission_objectives (id, title, description, category, status,
       progress_percentage, start_date, target_date, priority, scenario_data,
       required_actions, completion_conditions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
     [mission.id, mission.title, mission.description, mission.category,
      mission.status, mission.progress_percentage, mission.start_date,
      mission.target_date, mission.priority, JSON.stringify(mission.scenario_data),
      JSON.stringify(mission.required_actions),
      JSON.stringify(mission.completion_conditions)]
   )
   return NextResponse.json({ id: result.lastID })
 } catch (error) {
   return NextResponse.json(
     { error: error instanceof Error ? error.message : 'Failed to create mission' },
     { status: 500 }
   )
 } finally {
   await db.close()
 }
}

export async function PUT(request: Request) {
 const db = await getDb()
 try {
   const mission = await request.json()
   await db.run(
     `UPDATE mission_objectives SET title = ?, description = ?, category = ?,
      status = ?, progress_percentage = ?, start_date = ?, target_date = ?,
      priority = ?, scenario_data = ?, required_actions = ?,
      completion_conditions = ? WHERE id = ?`,
     [mission.title, mission.description, mission.category, mission.status,
      mission.progress_percentage, mission.start_date, mission.target_date,
      mission.priority, JSON.stringify(mission.scenario_data),
      JSON.stringify(mission.required_actions),
      JSON.stringify(mission.completion_conditions), mission.id]
   )
   return NextResponse.json({ success: true })
 } catch (error) {
   return NextResponse.json(
     { error: error instanceof Error ? error.message : 'Failed to update mission' },
     { status: 500 }
   )
 } finally {
   await db.close()
 }
}