-- NHL Contract Value Tracker Database Schema
-- Created: 2025-12-09

-- Teams table
CREATE TABLE IF NOT EXISTS teams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  abbreviation TEXT NOT NULL UNIQUE,
  conference TEXT NOT NULL CHECK (conference IN ('Eastern', 'Western')),
  division TEXT NOT NULL CHECK (division IN ('Atlantic', 'Metropolitan', 'Central', 'Pacific')),
  city TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Players table
CREATE TABLE IF NOT EXISTS players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  position TEXT NOT NULL CHECK (position IN ('C', 'LW', 'RW', 'D', 'G')),
  team_id INTEGER NOT NULL,
  age INTEGER NOT NULL,
  handedness TEXT CHECK (handedness IN ('L', 'R')),
  height_inches INTEGER,
  weight_lbs INTEGER,
  birth_date TEXT,
  nationality TEXT,
  draft_year INTEGER,
  draft_round INTEGER,
  draft_overall INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES teams(id)
);

-- Contracts table
CREATE TABLE IF NOT EXISTS contracts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id INTEGER NOT NULL,
  team_id INTEGER NOT NULL,
  start_year INTEGER NOT NULL,
  end_year INTEGER NOT NULL,
  cap_hit REAL NOT NULL, -- Annual Average Value (AAV)
  total_value REAL NOT NULL,
  signing_date TEXT,
  signing_age INTEGER,
  contract_type TEXT CHECK (contract_type IN ('Entry Level', 'Standard', 'Extension', 'UFA', 'RFA')),
  clauses TEXT, -- NTC/NMC details as JSON or text
  signing_status TEXT DEFAULT 'Active' CHECK (signing_status IN ('Active', 'Expired', 'Terminated', 'Buyout')),
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (player_id) REFERENCES players(id),
  FOREIGN KEY (team_id) REFERENCES teams(id)
);

-- Season stats table
CREATE TABLE IF NOT EXISTS season_stats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id INTEGER NOT NULL,
  season TEXT NOT NULL, -- Format: "2023-24"
  games_played INTEGER NOT NULL DEFAULT 0,
  goals INTEGER NOT NULL DEFAULT 0,
  assists INTEGER NOT NULL DEFAULT 0,
  points INTEGER NOT NULL DEFAULT 0,
  plus_minus INTEGER DEFAULT 0,
  penalty_minutes INTEGER DEFAULT 0,
  powerplay_goals INTEGER DEFAULT 0,
  powerplay_points INTEGER DEFAULT 0,
  shorthanded_goals INTEGER DEFAULT 0,
  shorthanded_points INTEGER DEFAULT 0,
  game_winning_goals INTEGER DEFAULT 0,
  overtime_goals INTEGER DEFAULT 0,
  shots INTEGER DEFAULT 0,
  shooting_percentage REAL DEFAULT 0,
  toi_per_game REAL DEFAULT 0, -- Time on ice in minutes
  hits INTEGER DEFAULT 0,
  blocks INTEGER DEFAULT 0,
  -- Goalie specific stats
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  otl INTEGER DEFAULT 0,
  saves INTEGER DEFAULT 0,
  shots_against INTEGER DEFAULT 0,
  save_percentage REAL DEFAULT 0,
  goals_against_average REAL DEFAULT 0,
  shutouts INTEGER DEFAULT 0,
  -- Advanced metrics placeholders
  corsi_for_percentage REAL DEFAULT 0,
  fenwick_for_percentage REAL DEFAULT 0,
  pdo REAL DEFAULT 0,
  war REAL DEFAULT 0, -- Wins Above Replacement
  gar REAL DEFAULT 0, -- Goals Above Replacement
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (player_id) REFERENCES players(id),
  UNIQUE(player_id, season)
);

-- Value assessments table (calculated values)
CREATE TABLE IF NOT EXISTS value_assessments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id INTEGER NOT NULL,
  season TEXT NOT NULL,
  contract_id INTEGER,
  value_score REAL NOT NULL, -- Normalized score 0-100
  value_label TEXT NOT NULL CHECK (value_label IN ('Undervalued', 'Fair Value', 'Overvalued')),
  cost_per_point REAL,
  cost_per_goal REAL,
  cost_per_60 REAL, -- Cost per 60 minutes of ice time
  percentile_rank REAL, -- Compared to league averages
  calculation_method TEXT, -- Description of how value was calculated
  calculation_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (player_id) REFERENCES players(id),
  FOREIGN KEY (contract_id) REFERENCES contracts(id),
  UNIQUE(player_id, season)
);

-- Contract predictions table
CREATE TABLE IF NOT EXISTS contract_predictions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id INTEGER NOT NULL,
  predicted_aav REAL NOT NULL,
  predicted_term INTEGER NOT NULL, -- Years
  confidence_level TEXT CHECK (confidence_level IN ('Low', 'Medium', 'High')),
  comparable_players TEXT, -- JSON array of similar player IDs
  prediction_method TEXT, -- 'Comparables' or 'Regression'
  model_features TEXT, -- JSON of features used
  prediction_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (player_id) REFERENCES players(id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_players_team ON players(team_id);
CREATE INDEX IF NOT EXISTS idx_players_position ON players(position);
CREATE INDEX IF NOT EXISTS idx_contracts_player ON contracts(player_id);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(signing_status);
CREATE INDEX IF NOT EXISTS idx_season_stats_player ON season_stats(player_id);
CREATE INDEX IF NOT EXISTS idx_season_stats_season ON season_stats(season);
CREATE INDEX IF NOT EXISTS idx_value_assessments_player ON value_assessments(player_id);
CREATE INDEX IF NOT EXISTS idx_value_assessments_label ON value_assessments(value_label);
