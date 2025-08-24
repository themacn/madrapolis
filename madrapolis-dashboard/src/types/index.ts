// src/types/index.ts

import { Region } from "./map"

export interface GameState {
    currentScenario?: string
    playerLocation?: string
    activeObjectives?: string[]
    influence?: Record<string, number>
    resources?: Record<string, number>
    regions: Record<string, Region>;
    characterLocations: Record<string, [number, number]>;
    selectedRegion: string | null;
    currentZoom: number;
    npcs: NPC[];
  }
  
  export interface DbGameSession {
    id: string
    player_name: string
    start_time: string
    last_saved: string
    game_state: string
  }
  
  export interface GameSession {
    id: string
    player_name: string
    start_time: string
    last_saved: string
    game_state: GameState
  }
  
  export interface DbCharacterFinance {
    id: string
    character_id: string
    balance: number 
    income_sources: string
    monthly_income: number
    monthly_expenses: number
    financial_status: string
    last_updated: string
   }
   
   export interface CharacterFinance {
    id: string
    character_id: string
    balance: number
    income_sources: string[]
    monthly_income: number
    monthly_expenses: number
    financial_status: string
    last_updated: string
   }
   
   export interface DbInventoryItem {
    id: string
    character_id: string
    item_name: string
    category: string | null
    quantity: number
    value: number
    condition: string | null
    is_essential: number
    location: string | null
    notes: string | null
   }
   
   export interface InventoryItem {
    id: string
    character_id: string
    item_name: string
    category?: string
    quantity: number
    value: number
    condition?: string
    is_essential: boolean
    location?: string
    notes?: string
   }
   
   export interface DbNPC {
    id: string
    name: string
    full_name: string | null
    age: number | null
    occupation: string | null
    faction: string | null
    social_class: string | null
    political_leaning: string | null
    current_location: string | null
    personality_traits: string
    background: string | null
   }
   
   export interface NPC {
    id: string
    name: string
    full_name?: string
    age?: number
    occupation?: string
    faction?: string
    social_class?: string
    political_leaning?: string
    current_location?: string
    personality_traits: string[]
    background?: string
   }
   
   export interface DbMissionObjective {
    id: string
    title: string
    description: string | null
    category: string | null
    status: string
    progress_percentage: number
    start_date: string | null
    target_date: string | null
    priority: number | null
    scenario_data: string
    required_actions: string
    completion_conditions: string
   }
   
   export interface ScenarioData {
    conditions: string[]
    rewards: string[]
    requirements: string[]
    targetInfluence?: number
    timeLimit?: string
    dependencies?: string[]
   }
   
   export interface MissionObjective {
    id: string
    title: string
    description?: string
    category?: string
    status: string
    progress_percentage: number
    start_date?: string
    target_date?: string
    priority?: number
    scenario_data: ScenarioData
    required_actions: string[]
    completion_conditions: string[]
   }
   
   export interface DbScenario {
    id: string
    type: string
    title: string
    description: string | null
    difficulty: number
    status: string
    created_at: string
    updated_at: string
   }
   
   export type Scenario = DbScenario
   
   export interface InteractionHistory {
    date: string
    type: string
    description: string
    impact: number
   }

export type { Region }
