import { fileURLToPath } from 'url';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListToolsRequestSchema,
  CallToolRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { open, Database } from 'sqlite';
import sqlite3 from 'sqlite3';

// Scenario Generation System
class ScenarioGenerator {
  private scenarios: { [key: string]: any } = {
    political: [
      {
        title: "Local Political Uprising",
        description: "A growing political movement challenges British colonial rule",
        objectives: [
          "Gather local support",
          "Identify key political leaders",
          "Develop strategic communication plan"
        ],
        difficulty: 7,
        potentialOutcomes: [
          "Peaceful negotiation",
          "Escalating tensions",
          "Partial political reforms"
        ]
      },
      {
        title: "Diplomatic Intrigue",
        description: "Navigate complex diplomatic relations between local factions",
        objectives: [
          "Build alliance networks",
          "Mediate inter-faction conflicts",
          "Expose colonial administrative weaknesses"
        ],
        difficulty: 8,
        potentialOutcomes: [
          "Strategic diplomatic breakthrough",
          "Temporary political stalemate",
          "Increased regional instability"
        ]
      }
    ],
    economic: [
      {
        title: "Economic Independence Initiative",
        description: "Develop economic strategies to reduce colonial economic control",
        objectives: [
          "Establish local trade networks",
          "Create alternative financial institutions",
          "Reduce dependency on British economic systems"
        ],
        difficulty: 6,
        potentialOutcomes: [
          "Partial economic autonomy",
          "New trade partnerships",
          "Economic resistance"
        ]
      }
    ],
    military: [
      {
        title: "Strategic Resistance Movement",
        description: "Build and organize a covert resistance network",
        objectives: [
          "Recruit and train resistance members",
          "Acquire strategic resources",
          "Develop tactical communication systems"
        ],
        difficulty: 9,
        potentialOutcomes: [
          "Successful underground movement",
          "Partial military organization",
          "Increased colonial military presence"
        ]
      }
    ]
  };

  generateScenario(type: string, difficultyLevel: number = 5): any {
    const scenarioPool = this.scenarios[type] || [];

    if (scenarioPool.length === 0) {
      throw new Error(`No scenarios available for type: ${type}`);
    }

    // Select scenario closest to difficulty level
    const scenario = scenarioPool.reduce((closest: any, current: any) =>
      Math.abs(current.difficulty - difficultyLevel) < Math.abs(closest.difficulty - difficultyLevel)
        ? current
        : closest
    );

    return {
      id: uuidv4(),
      type: type,
      ...scenario,
      generatedAt: new Date().toISOString(),
      difficulty: difficultyLevel
    };
  }
}

// Enhanced logging mechanism
class GameLogger {
  private logFile: string;

  constructor(logDirectory: string) {
    // Ensure log directory exists
    if (!fs.existsSync(logDirectory)) {
      fs.mkdirSync(logDirectory, { recursive: true });
    }
    this.logFile = path.join(logDirectory, `game_mcp_${new Date().toISOString().replace(/:/g, '-')}.log`);
  }

  log(level: 'INFO' | 'WARN' | 'ERROR', message: string, metadata?: Record<string, any>) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      metadata: metadata || {}
    };

    try {
      fs.appendFileSync(this.logFile, JSON.stringify(logEntry) + '\n');
      console[level.toLowerCase() as 'info' | 'warn' | 'error'](logEntry.message);
    } catch (error) {
      console.error('Logging failed', error);
    }
  }
}

// Game State Management MCP Server
class GameStateMCP {
  private db: Database | null = null;
  private server: Server;
  private dbPath: string;
  private logger: GameLogger;
  private scenarioGenerator: ScenarioGenerator;

  constructor(dbPath: string, logDirectory: string) {
    this.dbPath = dbPath;
    this.logger = new GameLogger(logDirectory);
    this.scenarioGenerator = new ScenarioGenerator();

    this.server = new Server(
      {
        name: "madrapolis-game-server",
        version: "1.3.0"
      },
      {
        capabilities: {
          tools: {},
          resources: {},
          prompts: {}
        }
      }
    );
  }

  // Initialize database with comprehensive schema
  // Initialize database with comprehensive schema
private async setupDatabaseSchema() {
  if (!this.db) throw new Error('Database not initialized');

  const schemaTables = [
    // Game Sessions Table
    `CREATE TABLE IF NOT EXISTS game_sessions (
      id TEXT PRIMARY KEY,
      player_name TEXT NOT NULL,
      start_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_saved DATETIME DEFAULT CURRENT_TIMESTAMP,
      game_state JSON
    )`,

    // Character Finances Table
    `CREATE TABLE IF NOT EXISTS character_finances (
      id TEXT PRIMARY KEY,
      player_name TEXT NOT NULL,
      character_id TEXT NOT NULL,
      balance REAL DEFAULT 0,
      income_sources TEXT,
      monthly_income REAL DEFAULT 0,
      monthly_expenses REAL DEFAULT 0,
      financial_status TEXT,
      last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,

    // Inventory Management Table
    `CREATE TABLE IF NOT EXISTS inventory_items (
      id TEXT PRIMARY KEY,
      player_name TEXT NOT NULL,
      character_id TEXT NOT NULL,
      item_name TEXT NOT NULL,
      category TEXT,
      quantity INTEGER DEFAULT 1,
      value REAL DEFAULT 0,
      condition TEXT,
      is_essential INTEGER DEFAULT 0,
      location TEXT,
      notes TEXT
    )`,

    // NPCs Table
    `CREATE TABLE IF NOT EXISTS npcs (
      id TEXT PRIMARY KEY,
      player_name TEXT NOT NULL,
      name TEXT NOT NULL,
      full_name TEXT,
      age INTEGER,
      occupation TEXT,
      faction TEXT,
      social_class TEXT,
      political_leaning TEXT,
      current_location TEXT,
      personality_traits TEXT,
      background TEXT
    )`,

    // Relationships Table
    `CREATE TABLE IF NOT EXISTS relationships (
      id TEXT PRIMARY KEY,
      player_name TEXT NOT NULL,
      character1_id TEXT NOT NULL,
      character2_id TEXT NOT NULL,
      relationship_type TEXT,
      trust_level REAL DEFAULT 50,
      interaction_history TEXT
    )`,

    // Mission Objectives Table
    `CREATE TABLE IF NOT EXISTS mission_objectives (
      id TEXT PRIMARY KEY,
      player_name TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT,
      status TEXT DEFAULT 'active',
      progress_percentage REAL DEFAULT 0,
      start_date DATETIME,
      target_date DATETIME,
      priority INTEGER,
      scenario_data JSON,
      required_actions TEXT,
      completion_conditions TEXT
    )`,

    // Scenarios Table
    `CREATE TABLE IF NOT EXISTS scenarios (
      id TEXT PRIMARY KEY,
      player_name TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      difficulty INTEGER,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ];

  for (const tableSchema of schemaTables) {
    try {
      await this.db.exec(tableSchema);
      this.logger.log('INFO', `Table created/verified`, {
        schema: tableSchema.split('\n')[0].trim()
      });
    } catch (error) {
      this.logger.log('ERROR', 'Failed to create table', {
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }
}

  // Initialize database connection
  async initializeDatabase() {
    try {
      // Ensure database directory exists
      const dbDirectory = path.dirname(this.dbPath);
      if (!fs.existsSync(dbDirectory)) {
        fs.mkdirSync(dbDirectory, { recursive: true });
      }

      // Open database with enhanced configuration
      this.db = await open({
        filename: this.dbPath,
        driver: sqlite3.Database,
        mode: sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE
      });

      this.logger.log('INFO', 'Database initialized successfully', {
        path: this.dbPath
      });

      // Setup database schema
      await this.setupDatabaseSchema();
    } catch (error) {
      this.logger.log('ERROR', 'Database initialization failed', {
        error: error instanceof Error ? error.message : String(error)
      });
      throw error;
    }
  }

  // Setup MCP Server Handlers
  async setupMCPHandlers() {
    // Resource Handlers
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      return {
        resources: [
          {
            uri: "game://sessions",
            name: "Game Sessions",
            description: "Available game sessions and their metadata"
          },
          {
            uri: "game://scenarios",
            name: "Game Scenarios",
            description: "Generated and active game scenarios"
          }
        ]
      };
    });

    // Read Resource Handler
    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;

      if (!this.db) throw new Error('Database not initialized');

      switch(uri) {
        case "game://sessions":
          const sessions = await this.db.all('SELECT * FROM game_sessions');
          return { contents: [{ text: JSON.stringify(sessions, null, 2) }] };

        case "game://scenarios":
          const scenarios = await this.db.all('SELECT * FROM scenarios ORDER BY created_at DESC');
          return { contents: [{ text: JSON.stringify(scenarios, null, 2) }] };

        default:
          throw new Error(`Unsupported resource: ${uri}`);
      }
    });

    // Tools Handler
    // Tools Handler
this.server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      // Financial Tools
      {
        name: "manage_character_finances",
        description: "Update financial profile for a character",
        inputSchema: {
          type: "object",
          properties: {
            player_name: { type: "string" },
            character_id: { type: "string" },
            balance: { type: "number" },
            income_sources: { type: "array", items: { type: "string" } },
            monthly_income: { type: "number" },
            monthly_expenses: { type: "number" },
            financial_status: {
              type: "string",
              enum: ["stable", "struggling", "wealthy", "in_debt"]
            }
          },
          required: ["player_name", "character_id"]
        }
      },
      // Inventory Tools
      {
        name: "add_inventory_item",
        description: "Add an item to a character's inventory",
        inputSchema: {
          type: "object",
          properties: {
            player_name: { type: "string" },
            character_id: { type: "string" },
            item_name: { type: "string" },
            quantity: { type: "number", default: 1 },
            category: { type: "string" },
            value: { type: "number" },
            condition: { type: "string" },
            is_essential: { type: "boolean" },
            location: { type: "string" },
            notes: { type: "string" }
          },
          required: ["player_name", "character_id", "item_name"]
        }
      },
      // NPC Tools
      {
        name: "create_npc",
        description: "Create a new NPC with detailed profile",
        inputSchema: {
          type: "object",
          properties: {
            player_name: { type: "string" },
            name: { type: "string" },
            full_name: { type: "string" },
            age: { type: "number" },
            occupation: { type: "string" },
            faction: { type: "string" },
            social_class: { type: "string" },
            political_leaning: { type: "string" },
            current_location: { type: "string" },
            personality_traits: { type: "array", items: { type: "string" } },
            background: { type: "string" }
          },
          required: ["player_name", "name"]
        }
      },
      // Relationship Tools
      {
        name: "update_relationship",
        description: "Update relationship between characters",
        inputSchema: {
          type: "object",
          properties: {
            player_name: { type: "string" },
            character1_id: { type: "string" },
            character2_id: { type: "string" },
            relationship_type: { type: "string" },
            trust_level: { type: "number" }
          },
          required: ["player_name", "character1_id", "character2_id"]
        }
      },
      // Scenario Generation Tool
      {
        name: "generate_mission_scenario",
        description: "Create a dynamic mission scenario with objectives",
        inputSchema: {
          type: "object",
          properties: {
            player_name: { type: "string" },
            scenario_type: {
              type: "string",
              enum: ["political", "economic", "military", "diplomatic"]
            },
            difficulty_level: {
              type: "number",
              minimum: 1,
              maximum: 10
            },
            region: { type: "string" }
          },
          required: ["player_name", "scenario_type"]
        }
      },
      // Mission Objective Management Tool
      {
        name: "create_mission_objective",
        description: "Create and track a mission objective",
        inputSchema: {
          type: "object",
          properties: {
            player_name: { type: "string" },
            title: { type: "string" },
            description: { type: "string" },
            category: { type: "string" },
            priority: { type: "number", minimum: 1, maximum: 5 },
            target_date: { type: "string", format: "date-time" },
            required_actions: { type: "array", items: { type: "string" } }
          },
          required: ["player_name", "title", "category"]
        }
      },
      // Game Session Tool
      {
        name: "create_game_session",
        description: "Create a new game session",
        inputSchema: {
          type: "object",
          properties: {
            player_name: { type: "string" },
            game_state: { type: "object" }
          },
          required: ["player_name"]
        }
      },
      // Game Scenario Tool
      {
        name: "create_game_scenario",
        description: "Create a new game scenario",
        inputSchema: {
          type: "object",
          properties: {
            player_name: { type: "string" },
            type: {
              type: "string",
              enum: ["political", "economic", "military", "diplomatic"]
            },
            title: { type: "string" },
            description: { type: "string" },
            difficulty: { type: "number", minimum: 1, maximum: 10 }
          },
          required: ["player_name", "type", "title", "description", "difficulty"]
        }
      }
    ]
  };
});

    // Tool Execution Handler
   // Tool Execution Handler
this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (!this.db) throw new Error('Database not initialized');

  try {
    if (!args) {
      throw new Error('Arguments are missing');
    }

    switch(name) {
      case "manage_character_finances":
        await this.db.run(
          `INSERT OR REPLACE INTO character_finances
          (id, player_name, character_id, balance, income_sources,
           monthly_income, monthly_expenses, financial_status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            uuidv4(),
            args.player_name,
            args.character_id,
            args.balance || 0,
            JSON.stringify(args.income_sources || []),
            args.monthly_income || 0,
            args.monthly_expenses || 0,
            args.financial_status || 'stable'
          ]
        );
        return {
          content: [{
            type: 'text',
            text: 'Character finances updated'
          }]
        };

      case "add_inventory_item":
        await this.db.run(
          `INSERT INTO inventory_items
          (id, player_name, character_id, item_name, quantity, category,
           value, condition, is_essential, location, notes)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            uuidv4(),
            args.player_name,
            args.character_id,
            args.item_name,
            args.quantity || 1,
            args.category || '',
            args.value || 0,
            args.condition || 'good',
            args.is_essential ? 1 : 0,
            args.location || '',
            args.notes || ''
          ]
        );
        return {
          content: [{
            type: 'text',
            text: 'Inventory item added'
          }]
        };

      case "create_npc":
        await this.db.run(
          `INSERT INTO npcs
          (id, player_name, name, full_name, age, occupation, faction,
           social_class, political_leaning, current_location,
           personality_traits, background)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            uuidv4(),
            args.player_name,
            args.name,
            args.full_name || '',
            args.age || null,
            args.occupation || '',
            args.faction || '',
            args.social_class || '',
            args.political_leaning || '',
            args.current_location || '',
            JSON.stringify(args.personality_traits || []),
            args.background || ''
          ]
        );
        return {
          content: [{
            type: 'text',
            text: `NPC ${args.name} created`
          }]
        };

      case "update_relationship":
        await this.db.run(
          `INSERT OR REPLACE INTO relationships
          (id, player_name, character1_id, character2_id, relationship_type,
           trust_level)
          VALUES (?, ?, ?, ?, ?, ?)`,
          [
            uuidv4(),
            args.player_name,
            args.character1_id,
            args.character2_id,
            args.relationship_type || 'neutral',
            args.trust_level || 50
          ]
        );
        return {
          content: [{
            type: 'text',
            text: 'Relationship updated'
          }]
        };

      case "generate_mission_scenario":
        if (!args.player_name || !args.scenario_type || !args.difficulty_level) {
          throw new Error('player_name, scenario_type, and difficulty_level are required');
        }

        const scenarioType = String(args.scenario_type); // Ensure scenario_type is a string
        const difficultyLevel = Number(args.difficulty_level) || 5; // Ensure difficulty_level is a number

        const scenario = this.scenarioGenerator.generateScenario(
          scenarioType,
          difficultyLevel
        );

        // Ensure scenario object has all required fields
        if (!scenario.id || !scenario.type || !scenario.title || !scenario.description || !scenario.difficulty) {
          throw new Error('Generated scenario is missing required fields');
        }

        // Ensure all string fields are indeed strings
        if (typeof scenario.id !== 'string' || typeof scenario.type !== 'string' || 
            typeof scenario.title !== 'string' || typeof scenario.description !== 'string') {
          throw new Error('Generated scenario fields are not of the correct type');
        }

        // Ensure difficulty is a number
        if (typeof scenario.difficulty !== 'number') {
          throw new Error('Generated scenario difficulty is not a number');
        }

        // Save scenario to database
        await this.db.run(
          `INSERT INTO scenarios
          (id, player_name, type, title, description, difficulty, generated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            scenario.id,
            args.player_name,
            scenario.type,
            scenario.title,
            scenario.description,
            scenario.difficulty,
            scenario.generatedAt
          ]
        );

        return {
          content: [{
            type: 'text',
            text: JSON.stringify(scenario, null, 2)
          }]
        };

      case "create_mission_objective":
        if (!args.player_name || !args.title || !args.category) {
          throw new Error('player_name, title, and category are required');
        }

        const objectiveId = uuidv4();
        await this.db.run(
          `INSERT INTO mission_objectives
          (id, player_name, title, description, category, priority,
           target_date, required_actions)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            objectiveId,
            args.player_name,
            args.title,
            args.description || '',
            args.category,
            args.priority || 3,
            args.target_date || null,
            JSON.stringify(args.required_actions || [])
          ]
        );

        return {
          content: [{
            type: 'text',
            text: `Mission objective created: ${args.title}`
          }]
        };

      case "create_game_session":
        if (!args.player_name) {
          throw new Error('player_name is required');
        }

        await this.db.run(
          `INSERT INTO game_sessions
          (id, player_name, game_state)
          VALUES (?, ?, ?)`,
          [
            uuidv4(),
            args.player_name,
            JSON.stringify(args.game_state || {})
          ]
        );

        return {
          content: [{
            type: 'text',
            text: 'Game session created'
          }]
        };

      case "create_game_scenario":
        if (!args.player_name || !args.type || !args.title || !args.description || !args.difficulty) {
          throw new Error('player_name, type, title, description, and difficulty are required');
        }

        const scenarioId = uuidv4();
        await this.db.run(
          `INSERT INTO scenarios
          (id, player_name, type, title, description, difficulty, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            scenarioId,
            args.player_name,
            args.type,
            args.title,
            args.description,
            args.difficulty,
            new Date().toISOString()
          ]
        );

        return {
          content: [{
            type: 'text',
            text: `Game scenario created: ${args.title}`
          }]
        };

      default:
        throw new Error(`Unsupported tool: ${name}`);
    }
  } catch (error) {
    this.logger.log('ERROR', 'Tool execution failed', {
      error: error instanceof Error ? error.message : String(error)
    });
    throw error;
  }
});
  }

  // Start the MCP Server
  async start() {
    try {
      // Initialize database
      await this.initializeDatabase();

      // Setup MCP handlers
      await this.setupMCPHandlers();

      // Connect with stdio transport
      const transport = new StdioServerTransport();
      await this.server.connect(transport);

      this.logger.log('INFO', "Madrapolis Game MCP Server started");
    } catch (error) {
      this.logger.log('ERROR', 'Server startup failed', {
        error: error instanceof Error ? error.message : String(error)
      });
      throw error;
    }
  }

  // Graceful shutdown method
  async shutdown() {
    try {
      if (this.db) {
        await this.db.close();
        this.logger.log('INFO', 'Database connection closed');
      }
    } catch (error) {
      this.logger.log('ERROR', 'Shutdown failed', {
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }
}

// Command-line argument parsing
function parseArgs() {
  const args = process.argv.slice(2);
  const parsedArgs: Record<string, string> = {};

  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].replace(/^--/, '');
    const value = args[i + 1];
    if (key && value) {
      parsedArgs[key] = value;
    }
  }

  return parsedArgs;
}

// Main execution function
async function main() {
  // Determine paths using fileURLToPath and URL
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  // Parse command-line arguments
  const cliArgs = parseArgs();

  // Determine paths
  const dbPath = path.resolve(__dirname, '../madrapolis.db');
  const logDirectory = path.resolve(__dirname, '../logs');

  // Create game MCP server instance
  const gameMCPServer = new GameStateMCP(dbPath, logDirectory);

  // Handle process signals for graceful shutdown
  process.on('SIGINT', async () => {
    console.log('Received SIGINT. Shutting down...');
    await gameMCPServer.shutdown();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('Received SIGTERM. Shutting down...');
    await gameMCPServer.shutdown();
    process.exit(0);
  });

  try {
    // Initialize game session if arguments provided
    if (cliArgs.topic || cliArgs['player-name']) {
      // Additional initialization logic can be added here
      console.log('Initializing game with:', cliArgs);
    }

    // Start the server
    await gameMCPServer.start();
  } catch (error) {
    console.error('Failed to start Game MCP Server:', error);
    process.exit(1);
  }
}

// Prevent unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Execute main function
main().catch(console.error);