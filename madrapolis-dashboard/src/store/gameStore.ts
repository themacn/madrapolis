// src/store/gameStore.ts
import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { GameSession, NPC, MissionObjective, Scenario, CharacterFinance, InventoryItem } from '@/types'
import { dbService } from '@/lib/db'
import { Region } from '@/types/map'
import { calculateRegionalInfluence } from '@/utils/influenceCalculator'
import { getLocationCoordinates } from '@/utils/locationService'

interface GameState {
  session: GameSession | null
  npcs: NPC[]
  missions: MissionObjective[]
  scenarios: Scenario[]
  finances: CharacterFinance[]
  inventory: InventoryItem[]
  selectedCharacter: string | null
  selectedRegion: string | null;
  regions: Record<string, Region>;
  characterLocations: Record<string, [number, number]>;
  currentZoom: number;
  loading: {
    session: boolean
    npcs: boolean
    missions: boolean
    scenarios: boolean
    finances: boolean
    inventory: boolean
  }
  error: string | null
}

interface GameActions {
  initializeGame: (sessionId: string) => Promise<void>
  updateSession: (session: GameSession) => void
  updateNPCs: (npcs: NPC[]) => void
  updateMissions: (missions: MissionObjective[]) => void
  updateScenarios: (scenarios: Scenario[]) => void
  updateFinances: (finances: CharacterFinance[]) => void
  updateInventory: (inventory: InventoryItem[]) => void
  setSelectedCharacter: (id: string | null) => void
  setSelectedRegion: (region: string | null) => void
  addNPC: (npc: NPC) => Promise<void>
  updateNPC: (npc: NPC) => Promise<void>
  addMission: (mission: MissionObjective) => Promise<void>
  completeMission: (missionId: string) => Promise<void>
  updateFinance: (finance: CharacterFinance) => Promise<void>
  addInventoryItem: (item: InventoryItem) => Promise<void>
  updateInventoryItem: (item: InventoryItem) => Promise<void>
  updateCharacterLocations: () => Promise<void>; 
  updateRegionInfluence: () =>Promise<void>;
}

export const useGameStore = create<GameState & GameActions>()(
  subscribeWithSelector((set, get) => ({
    session: null,
    npcs: [],
    missions: [],
    scenarios: [],
    finances: [],
    inventory: [],
    selectedCharacter: null,
    selectedRegion: null,
    regions: {},
    characterLocations: {},
    currentZoom: 6,
    loading: {
      session: false,
      npcs: false,
      missions: false,
      scenarios: false,
      finances: false,
      inventory: false
    },
    error: null,

    // src/store/gameStore.ts
// src/store/gameStore.ts
initializeGame: async (playerName: string) => {
  set({ loading: { ...get().loading, session: true } })
  try {
    // Check for existing session
    const sessionResponse = await fetch(`/api/sessions?playerName=${playerName}`);
    const existingSession = await sessionResponse.json();

    let session;
    if (!existingSession) {
      // Create new session if none exists
      const newSessionResponse = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player_name: playerName })
      });
      session = await newSessionResponse.json();
    } else {
      session = existingSession;
    }

    // Fetch related data
    const [npcs, missions, finances, inventory] = await Promise.all([
      dbService.fetchNPCs(),
      dbService.fetchMissionObjectives(),
      dbService.fetchFinances(),
      dbService.fetchInventory()
    ]);

    set({
      session,
      npcs,
      missions,
      finances,
      inventory,
      loading: { ...get().loading, session: false }
    });
  } catch (error) {
    set({ 
      error: error instanceof Error ? error.message : 'Failed to initialize game',
      loading: { ...get().loading, session: false }
    });
  }
},

    updateSession: (session) => set({ session }),
    updateNPCs: (npcs) => set({ npcs }),
    updateMissions: (missions) => set({ missions }),
    updateScenarios: (scenarios) => set({ scenarios }),
    updateFinances: (finances) => set({ finances }),
    updateInventory: (inventory) => set({ inventory }),
    setSelectedCharacter: (id) => set({ selectedCharacter: id }),
    setSelectedRegion: (id) => set({ selectedRegion: id }),

    addNPC: async (npc) => {
      try {
        await dbService.updateNPC(npc)
        set({ npcs: [...get().npcs, npc] })
      } catch (error) {
        set({ error: error instanceof Error ? error.message : 'Failed to add NPC' })
      }
    },

    updateNPC: async (npc) => {
      try {
        await dbService.updateNPC(npc)
        set({ npcs: get().npcs.map(n => n.id === npc.id ? npc : n) })
      } catch (error) {
        set({ error: error instanceof Error ? error.message : 'Failed to update NPC' })
      }
    },

    addMission: async (mission) => {
      try {
        await dbService.updateMission(mission)
        set({ missions: [...get().missions, mission] })
      } catch (error) {
        set({ error: error instanceof Error ? error.message : 'Failed to add mission' })
      }
    },

    completeMission: async (missionId) => {
      try {
        const mission = get().missions.find(m => m.id === missionId)
        if (!mission) return
        
        const updatedMission = {
          ...mission,
          status: 'completed',
          progress_percentage: 100
        }
        await dbService.updateMission(updatedMission)
        set({ missions: get().missions.map(m => m.id === missionId ? updatedMission : m) })
      } catch (error) {
        set({ error: error instanceof Error ? error.message : 'Failed to complete mission' })
      }
    },

    updateFinance: async (finance) => {
      try {
        await dbService.updateFinance(finance)
        set({ finances: get().finances.map(f => f.id === finance.id ? finance : f) })
      } catch (error) {
        set({ error: error instanceof Error ? error.message : 'Failed to update finances' })
      }
    },

    addInventoryItem: async (item) => {
      try {
        await dbService.updateInventory(item)
        set({ inventory: [...get().inventory, item] })
      } catch (error) {
        set({ error: error instanceof Error ? error.message : 'Failed to add inventory item' })
      }
    },

    updateInventoryItem: async (item) => {
      try {
        await dbService.updateInventory(item)
        set({ inventory: get().inventory.map(i => i.id === item.id ? item : i) })
      } catch (error) {
        set({ error: error instanceof Error ? error.message : 'Failed to update inventory item' })
      }
    },
    updateCharacterLocations: async () => {
      const npcs = get().npcs;
      const newLocations: Record<string, [number, number]> = {};
      
      for (const npc of npcs) {
        const coords = getLocationCoordinates(npc.current_location || '');
        if (coords) {
          newLocations[npc.id] = coords;
        }
      }
      
      set({ characterLocations: newLocations });
    },

    updateRegionInfluence: async () => {
      const regions = {...get().regions};
      const npcs = get().npcs;
      
      Object.values(regions).forEach(region => {
        const influence = calculateRegionalInfluence(region, npcs);
        region.influenceLevel = influence;
      });
      
      set({ regions });
    },

    
  }))
)