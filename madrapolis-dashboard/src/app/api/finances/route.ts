// src/app/api/finances/route.ts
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
   const finances = await db.all('SELECT * FROM character_finances')
   return NextResponse.json(finances)
 } catch (error) {
   return NextResponse.json(
     { error: error instanceof Error ? error.message : 'Failed to fetch finances' },
     { status: 500 }
   )
 } finally {
   await db.close()
 }
}

export async function POST(request: Request) {
 const db = await getDb()
 try {
   const finance = await request.json()
   const result = await db.run(
     `INSERT INTO character_finances (id, character_id, balance, income_sources,
       monthly_income, monthly_expenses, financial_status)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
     [finance.id, finance.character_id, finance.balance,
      JSON.stringify(finance.income_sources), finance.monthly_income,
      finance.monthly_expenses, finance.financial_status]
   )
   return NextResponse.json({ id: result.lastID })
 } catch (error) {
   return NextResponse.json(
     { error: error instanceof Error ? error.message : 'Failed to create finance record' },
     { status: 500 }
   )
 } finally {
   await db.close()
 }
}

export async function PUT(request: Request) {
 const db = await getDb()
 try {
   const finance = await request.json()
   await db.run(
     `UPDATE character_finances SET balance = ?, income_sources = ?,
      monthly_income = ?, monthly_expenses = ?, financial_status = ?
      WHERE id = ? AND character_id = ?`,
     [finance.balance, JSON.stringify(finance.income_sources),
      finance.monthly_income, finance.monthly_expenses,
      finance.financial_status, finance.id, finance.character_id]
   )
   return NextResponse.json({ success: true })
 } catch (error) {
   return NextResponse.json(
     { error: error instanceof Error ? error.message : 'Failed to update finance record' },
     { status: 500 }
   )
 } finally {
   await db.close()
 }
}