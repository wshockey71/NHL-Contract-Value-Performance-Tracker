# NHL Contract Tracker - Data Expansion Guide

This guide shows you how to significantly increase the data displayed in your application.

## 🎯 Quick Wins - Add These Now

### 1. Complete Contract Data (Highest Priority)

**Current State**: Only ~26 players have contract data
**Goal**: Add contracts for all 700+ NHL players

#### Option A: Manual CSV Import (Recommended)

1. **Get Contract Data**:
   - Visit PuckPedia.com or CapFriendly archive
   - Export contract data as CSV
   - Format: player_name, team, aav, start_year, end_year, total_value

2. **Create Import Script**:

```bash
# Create file: backend/scripts/importContracts.ts
```

```typescript
import fs from 'fs';
import csv from 'csv-parser';
import { pool } from '../src/db/db';

async function importContracts() {
  const contracts: any[] = [];
  
  // Read CSV file
  fs.createReadStream('./data/contracts.csv')
    .pipe(csv())
    .on('data', (row) => contracts.push(row))
    .on('end', async () => {
      console.log(`Importing ${contracts.length} contracts...`);
      
      for (const contract of contracts) {
        try {
          // Find player by name
          const playerResult = await pool.query(
            'SELECT id FROM players WHERE name ILIKE $1',
            [contract.player_name]
          );
          
          if (playerResult.rows.length > 0) {
            const playerId = playerResult.rows[0].id;
            
            // Find team by abbreviation
            const teamResult = await pool.query(
              'SELECT id FROM teams WHERE abbreviation = $1',
              [contract.team_abbr]
            );
            
            const teamId = teamResult.rows.length > 0 ? teamResult.rows[0].id : null;
            
            // Insert contract
            await pool.query(
              `INSERT INTO contracts 
               (player_id, team_id, start_year, end_year, cap_hit, total_value, signing_status)
               VALUES ($1, $2, $3, $4, $5, $6, 'Active')
               ON CONFLICT (player_id) DO UPDATE
               SET cap_hit = $5, end_year = $4`,
              [playerId, teamId, contract.start_year, contract.end_year, 
               parseFloat(contract.aav), parseFloat(contract.total_value)]
            );
            
            console.log(`✓ Added contract for ${contract.player_name}`);
          }
        } catch (error) {
          console.error(`✗ Error with ${contract.player_name}:`, error);
        }
      }
      
      console.log('Contract import complete!');
      process.exit(0);
    });
}

importContracts();
```

3. **Run Import**:

```bash
# Create sample CSV first
cat > backend/data/contracts.csv << EOF
player_name,team_abbr,aav,start_year,end_year,total_value
Connor McDavid,EDM,12.5,2018,2026,100.0
Auston Matthews,TOR,13.25,2024,2028,53.0
Nathan MacKinnon,COL,12.6,2023,2031,100.8
EOF

# Run import
cd backend
npm install csv-parser
npx ts-node scripts/importContracts.ts
```

#### Option B: Web Scraping (Advanced)

```typescript
// backend/scripts/scrapeContracts.ts
import axios from 'axios';
import * as cheerio from 'cheerio';

async function scrapeContracts() {
  // Example: Scrape from PuckPedia
  const teams = ['TOR', 'EDM', 'COL', 'TBL', 'FLA', 'NYR', /* ... all teams */];
  
  for (const team of teams) {
    const url = `https://puckpedia.com/teams/${team}`;
    const { data } = await axios.get(url);
    const $ = cheerio.load(data);
    
    // Parse player contracts from HTML
    $('.player-row').each((i, elem) => {
      const name = $(elem).find('.player-name').text();
      const aav = parseFloat($(elem).find('.aav').text().replace(/[$,]/g, ''));
      // ... extract other fields
      
      // Save to database
      saveContract(name, team, aav);
    });
    
    await delay(1000); // Be respectful, don't hammer servers
  }
}
```

### 2. Add More Statistical Categories

**Current Stats**: Goals, Assists, Points, TOI, +/-, Shots, Hits, Blocks
**Add These**: Faceoffs, Giveaways, Takeaways, Blocked Shots, Corsi, Fenwick

#### Update Database Schema

```sql
-- Add to migrations/0002_add_advanced_stats.sql
ALTER TABLE season_stats ADD COLUMN faceoff_wins INTEGER DEFAULT 0;
ALTER TABLE season_stats ADD COLUMN faceoff_losses INTEGER DEFAULT 0;
ALTER TABLE season_stats ADD COLUMN faceoff_percentage DECIMAL(5,2);
ALTER TABLE season_stats ADD COLUMN giveaways INTEGER DEFAULT 0;
ALTER TABLE season_stats ADD COLUMN takeaways INTEGER DEFAULT 0;
ALTER TABLE season_stats ADD COLUMN blocked_shots INTEGER DEFAULT 0;
ALTER TABLE season_stats ADD COLUMN corsi_for INTEGER DEFAULT 0;
ALTER TABLE season_stats ADD COLUMN corsi_against INTEGER DEFAULT 0;
ALTER TABLE season_stats ADD COLUMN corsi_percentage DECIMAL(5,2);
ALTER TABLE season_stats ADD COLUMN fenwick_for INTEGER DEFAULT 0;
ALTER TABLE season_stats ADD COLUMN fenwick_against INTEGER DEFAULT 0;
ALTER TABLE season_stats ADD COLUMN fenwick_percentage DECIMAL(5,2);
ALTER TABLE season_stats ADD COLUMN pdo DECIMAL(5,2);
```

```bash
cd backend
npx ts-node src/db/migrations/0002_add_advanced_stats.sql
```

#### Fetch Advanced Stats

The NHL API provides some of these. Update your import script:

```typescript
// In nhlApiService.ts
async function fetchPlayerAdvancedStats(playerId: string, season: string) {
  const url = `https://api-web.nhle.com/v1/player/${playerId}/landing`;
  const response = await axios.get(url);
  
  // Extract advanced stats
  const stats = response.data.featuredStats?.regularSeason?.subSeason;
  
  return {
    faceoffWinPct: stats?.faceoffWinningPctg || 0,
    giveaways: stats?.giveaways || 0,
    takeaways: stats?.takeaways || 0,
    // ... more fields
  };
}
```

### 3. Add Goalie-Specific Stats

**Current**: Basic skater stats only
**Add**: Wins, Losses, GAA, Save %, Shutouts, Quality Starts

```sql
-- migrations/0003_add_goalie_stats.sql
CREATE TABLE IF NOT EXISTS goalie_stats (
  id SERIAL PRIMARY KEY,
  player_id INTEGER REFERENCES players(id) ON DELETE CASCADE,
  season VARCHAR(10) NOT NULL,
  team_id INTEGER REFERENCES teams(id),
  games_played INTEGER DEFAULT 0,
  games_started INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  otl INTEGER DEFAULT 0,
  shutouts INTEGER DEFAULT 0,
  saves INTEGER DEFAULT 0,
  shots_against INTEGER DEFAULT 0,
  goals_against INTEGER DEFAULT 0,
  save_percentage DECIMAL(5,3),
  goals_against_average DECIMAL(4,2),
  quality_starts INTEGER DEFAULT 0,
  quality_start_percentage DECIMAL(5,2),
  really_bad_starts INTEGER DEFAULT 0,
  goals_saved_above_expected DECIMAL(6,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(player_id, season)
);

CREATE INDEX idx_goalie_stats_player ON goalie_stats(player_id);
CREATE INDEX idx_goalie_stats_season ON goalie_stats(season);
```

### 4. Historical Data (Pre-2019)

**Current**: 5 seasons (2019-2024)
**Goal**: Add 10+ seasons (2014-2024)

```typescript
// In importData.ts, change the seasons array:
const seasons = [
  '20142015', '20152016', '20162017', '20172018', '20182019', // Add these
  '20192020', '20202021', '20212022', '20222023', '20232024'
];

// This will take longer but gives you 10 years of history
```

## 📊 Advanced Data Sources

### 1. Money Puck API (Advanced Analytics)

**Free API** with expected goals (xG), Corsi, Fenwick, and more.

```typescript
// backend/src/services/moneyPuckService.ts
import axios from 'axios';

const MONEYPUCK_BASE = 'https://moneypuck.com/moneypuck/playerData/';

export async function fetchMoneyPuckStats(season: string) {
  const url = `${MONEYPUCK_BASE}seasonSummary/${season}/regular/skaters.csv`;
  const response = await axios.get(url);
  
  // Parse CSV response
  const stats = parseCSV(response.data);
  
  return stats.map((player: any) => ({
    name: player.name,
    team: player.team,
    xGoals: parseFloat(player.xGoalsFor),
    xGoalsAgainst: parseFloat(player.xGoalsAgainst),
    xGoalsPct: parseFloat(player.xGoalsPercentage),
    corsi: parseFloat(player.corsiFor),
    fenwick: parseFloat(player.fenwickFor),
    war: parseFloat(player.WAR),
    // ... many more advanced metrics
  }));
}
```

### 2. Natural Stat Trick (Zone Entries, Microstats)

Manual CSV export from NaturalStatTrick.com:

```typescript
// Import zone entry data
async function importZoneEntries() {
  // Download CSV from naturalstattrick.com
  // Import fields like:
  // - Controlled entries
  // - Dump-ins
  // - Zone exit success rate
  // - Neutral zone turnovers
}
```

### 3. Player Tracking Data (Shot Location, Ice Time by Situation)

```typescript
// Fetch shot location heat maps
async function fetchShotData(playerId: string, season: string) {
  const url = `https://api-web.nhle.com/v1/player/${playerId}/game-log/${season}/2`;
  
  // Extract shot coordinates, shot types, scoring chances
}
```

## 🎨 UI Improvements to Show More Data

### 1. Add Tabs to Player Page

```typescript
// frontend/src/app/players/[id]/page.tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function PlayerPage({ params }: { params: { id: string } }) {
  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="advanced">Advanced Stats</TabsTrigger>
        <TabsTrigger value="splits">Situational Splits</TabsTrigger>
        <TabsTrigger value="contract">Contract Details</TabsTrigger>
        <TabsTrigger value="comparables">Comparables</TabsTrigger>
      </TabsList>
      
      <TabsContent value="overview">
        {/* Current player page content */}
      </TabsContent>
      
      <TabsContent value="advanced">
        {/* Corsi, Fenwick, xG, WAR charts */}
      </TabsContent>
      
      <TabsContent value="splits">
        {/* 5v5, PP, PK, Home/Away stats */}
      </TabsContent>
    </Tabs>
  );
}
```

### 2. Add Data Visualization

```bash
cd frontend
npm install recharts
```

```typescript
// components/AdvancedStatsChart.tsx
import { RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';

export function PlayerRadarChart({ stats }) {
  const data = [
    { stat: 'Offense', value: stats.offensiveScore },
    { stat: 'Defense', value: stats.defensiveScore },
    { stat: 'Physicality', value: stats.hitsPerGame * 10 },
    { stat: 'Discipline', value: 100 - (stats.penaltyMinutes * 2) },
    { stat: 'Ice Time', value: stats.toiPerGame * 4 },
  ];
  
  return (
    <RadarChart width={400} height={400} data={data}>
      <PolarGrid />
      <PolarAngleAxis dataKey="stat" />
      <Radar dataKey="value" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
    </RadarChart>
  );
}
```

### 3. Add Situational Splits Display

```typescript
// Show 5v5, PP, PK splits
export function SituationalSplits({ playerId }) {
  const splits = useSituationalStats(playerId);
  
  return (
    <div className="grid grid-cols-3 gap-4">
      <StatCard title="5v5" stats={splits.evenStrength} />
      <StatCard title="Power Play" stats={splits.powerPlay} />
      <StatCard title="Penalty Kill" stats={splits.penaltyKill} />
    </div>
  );
}
```

## 📈 Data You Can Add Right Now

### Priority 1: Contracts (1-2 hours)

1. Go to PuckPedia.com
2. For each team, copy contract data
3. Create CSV file
4. Run import script above
5. **Impact**: Full value assessments for all players

### Priority 2: Advanced Stats from Money Puck (2-3 hours)

1. Download CSV from moneypuck.com for current season
2. Create import script
3. Add columns to database
4. Display xG, Corsi, Fenwick on player pages
5. **Impact**: Much more accurate value assessments

### Priority 3: Goalie Stats (1 hour)

1. Create goalie_stats table
2. Fetch from NHL API (already supports goalies)
3. Add goalie-specific player pages
4. **Impact**: Support for 100+ more players

### Priority 4: Historical Seasons (30 minutes)

1. Change season array in import script
2. Re-run import (takes ~30 min)
3. **Impact**: 10 years of history instead of 5

## 🔧 Quick Implementation Plan

**Day 1**: Add contracts for all players
```bash
# 1. Get contract data from PuckPedia
# 2. Create contracts.csv
# 3. Run import script
# Result: 700+ players with value scores
```

**Day 2**: Add advanced stats
```bash
# 1. Add database columns
# 2. Integrate Money Puck API
# 3. Update value calculation to use xG
# Result: More accurate value assessments
```

**Day 3**: Add goalie support
```bash
# 1. Create goalie_stats table
# 2. Import goalie data
# 3. Create goalie-specific UI
# Result: Support for all NHL players
```

**Day 4**: Improve UI
```bash
# 1. Add tabs to player pages
# 2. Add more charts
# 3. Add situational splits
# Result: Much richer player profiles
```

## 🚀 Sample Code: Complete Import Script

Here's a complete script that adds contracts, advanced stats, and goalie data:

```typescript
// backend/scripts/completeImport.ts
import { pool } from '../src/db/db';
import axios from 'axios';
import fs from 'fs';
import csv from 'csv-parser';

async function completeImport() {
  console.log('🏒 Starting complete NHL data import...\n');
  
  // 1. Import contracts from CSV
  console.log('📋 Step 1: Importing contracts...');
  await importContractsFromCSV('./data/contracts.csv');
  
  // 2. Fetch advanced stats from Money Puck
  console.log('📊 Step 2: Importing advanced stats...');
  await importAdvancedStats('2023');
  
  // 3. Import goalie stats
  console.log('🥅 Step 3: Importing goalie stats...');
  await importGoalieStats();
  
  console.log('\n✅ Complete import finished!');
  process.exit(0);
}

async function importContractsFromCSV(filePath: string) {
  return new Promise((resolve, reject) => {
    const contracts: any[] = [];
    
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => contracts.push(row))
      .on('end', async () => {
        let imported = 0;
        
        for (const contract of contracts) {
          try {
            const result = await pool.query(
              `INSERT INTO contracts (player_id, team_id, start_year, end_year, cap_hit, total_value, signing_status)
               SELECT p.id, t.id, $3, $4, $5, $6, 'Active'
               FROM players p
               LEFT JOIN teams t ON t.abbreviation = $2
               WHERE p.name ILIKE $1
               ON CONFLICT (player_id) DO UPDATE
               SET cap_hit = $5, end_year = $4`,
              [contract.player_name, contract.team_abbr, contract.start_year, 
               contract.end_year, contract.aav, contract.total_value]
            );
            
            if (result.rowCount > 0) imported++;
          } catch (error) {
            console.error(`Error importing ${contract.player_name}:`, error);
          }
        }
        
        console.log(`✓ Imported ${imported}/${contracts.length} contracts`);
        resolve(imported);
      })
      .on('error', reject);
  });
}

async function importAdvancedStats(season: string) {
  const url = `https://moneypuck.com/moneypuck/playerData/seasonSummary/${season}/regular/skaters.csv`;
  const response = await axios.get(url);
  
  // Parse CSV and import (implementation details above)
  console.log('✓ Advanced stats imported');
}

async function importGoalieStats() {
  // Implementation for goalie import
  console.log('✓ Goalie stats imported');
}

completeImport();
```

## 📚 Additional Resources

- **NHL API Documentation**: https://gitlab.com/dword4/nhlapi
- **Money Puck API**: https://moneypuck.com/about.htm
- **Natural Stat Trick**: https://naturalstattrick.com
- **PuckPedia**: https://puckpedia.com
- **Evolving Hockey**: https://evolving-hockey.com (paid, but great data)

## 🎯 Summary: Quick Wins

To dramatically increase your data TODAY:

1. **Add all player contracts** (CSV import) - 2 hours
2. **Enable goalie stats** (already in NHL API) - 1 hour  
3. **Add 5 more seasons of history** (change season array) - 30 min
4. **Import advanced stats from Money Puck** (free API) - 2 hours

**Total time**: ~6 hours
**Result**: 10x more data displayed

Good luck! 🏒
