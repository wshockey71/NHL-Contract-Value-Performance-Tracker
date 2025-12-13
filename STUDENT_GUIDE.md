# Student Developer Guide

Welcome! This guide is specifically for college students who want to understand, modify, and extend this NHL Contract Tracker project.

## 🎓 Learning Objectives

After studying this codebase, you should understand:
- Modern web application architecture (frontend + backend + database)
- RESTful API design patterns
- Database schema design and relationships
- Algorithm implementation and configuration
- TypeScript for type-safe code
- Edge deployment with Cloudflare

## 📚 Code Walkthrough

### 1. Database Schema (`migrations/0001_initial_schema.sql`)

**What it does**: Defines the structure of your data

**Key concepts**:
- **Primary Keys**: `id INTEGER PRIMARY KEY AUTOINCREMENT`
- **Foreign Keys**: Links between tables (e.g., player_id references players table)
- **Indexes**: Speed up queries on commonly searched columns
- **Constraints**: Enforce data rules (e.g., `CHECK (position IN ('C', 'LW', 'RW', 'D', 'G'))`)

**Try this**:
```sql
-- Add a new column to players table
ALTER TABLE players ADD COLUMN jersey_number INTEGER;

-- Create a migration file for this change
-- File: migrations/0002_add_jersey_number.sql
```

### 2. Value Assessment Engine (`src/value-engine.ts`)

**What it does**: Calculates if a player is over/under/fairly valued

**Algorithm breakdown**:
```typescript
// Step 1: Calculate raw production
raw_score = (goals * 1.5) + (assists * 1.0) + (toi_factor * 0.3)

// Step 2: Adjust for position
// Defensemen score fewer points, so they get a 1.2x multiplier
adjusted_score = raw_score * position_multiplier

// Step 3: Adjust for age
// Prime years (23-27) get full value, others are adjusted
age_adjusted = adjusted_score * age_factor

// Step 4: Calculate efficiency
// How much production per dollar of cap hit
efficiency = age_adjusted / cap_hit

// Step 5: Normalize to 0-100 scale
// Compare to league average
normalized = (efficiency / league_avg_efficiency) * 50
```

**Try modifying**:
- Change goal weight from 1.5 to 2.0 to value goal scorers more
- Add penalty minutes as a factor (for physical players)
- Create a different formula for defensemen vs. forwards

### 3. Prediction Engine (`src/prediction-engine.ts`)

**What it does**: Predicts future contract AAV and term

**Two methods**:

**Method 1: Comparables**
```typescript
// Find similar players
1. Filter by position (must match)
2. Filter by age (within 3 years)
3. Filter by games played (min 50)
4. Calculate similarity score (0-1 scale)
5. Take top 5 most similar
6. Average their contract values (weighted by similarity)
```

**Method 2: Simple Regression**
```typescript
// Basic linear model
predicted_aav = 1.5 + (ppg * 0.12) + (gpg * 0.08) + (toi/20 * 1.5)

// Adjust for age
if (age 24-27): multiply by 1.1 (prime years premium)
if (age > 30): multiply by 0.9 (aging discount)
```

**Try improving**:
- Add more features (hits, blocks, plus/minus)
- Weight recent seasons more heavily
- Consider team cap space in prediction

### 4. Backend API (`src/index.tsx`)

**What it does**: Handles HTTP requests and database queries

**Pattern**: Request → Validate → Query DB → Process → Response

**Example endpoint breakdown**:
```typescript
app.get('/api/players/:id', async (c) => {
  // 1. Extract ID from URL parameter
  const playerId = c.req.param('id')
  
  // 2. Query database
  const player = await DB.prepare(`
    SELECT * FROM players WHERE id = ?
  `).bind(playerId).first()
  
  // 3. Validate result
  if (!player) {
    return c.json({ success: false, error: 'Not found' }, 404)
  }
  
  // 4. Return response
  return c.json({ success: true, data: player })
})
```

**Try adding**:
- New endpoint: `GET /api/teams/:id/roster` (get all players on a team)
- New endpoint: `POST /api/players` (add a new player)
- New endpoint: `GET /api/compare?player1=1&player2=6` (compare two players)

### 5. Frontend (`public/static/app.js`)

**What it does**: Renders UI and handles user interactions

**Architecture**: State-based rendering
```javascript
// Global state
const state = {
  currentView: 'home',
  players: [],
  filters: { team: '', position: '' }
}

// When state changes, re-render
function updateState(newState) {
  Object.assign(state, newState)
  renderApp() // Re-render everything
}
```

**Event flow**:
1. User clicks button → Calls function
2. Function updates state → Triggers re-render
3. Re-render calls API → Gets fresh data
4. Data displayed → User sees update

**Try adding**:
- Dark mode toggle
- Save favorite players to localStorage
- Export player list to CSV
- Add sorting to tables

## 🛠️ Common Tasks

### Add a New Player Manually

```sql
-- Add to seed.sql
INSERT INTO players (name, position, team_id, age, handedness, height_inches, weight_lbs, birth_date, nationality) 
VALUES ('Connor Bedard', 'C', 8, 19, 'R', 70, 185, '2005-07-17', 'Canada');

-- Get the player ID (e.g., 27)
-- Add contract
INSERT INTO contracts (player_id, team_id, start_year, end_year, cap_hit, total_value, signing_age, contract_type, signing_status)
VALUES (27, 8, 2023, 2026, 0.95, 2.85, 18, 'Entry Level', 'Active');

-- Add stats
INSERT INTO season_stats (player_id, season, games_played, goals, assists, points, toi_per_game)
VALUES (27, '2023-24', 68, 22, 39, 61, 20.1);
```

### Change Value Thresholds

Edit `value-config.json`:
```json
{
  "thresholds": {
    "undervalued": { "min": 80, "max": 100 },  // Changed from 70
    "fairValue": { "min": 50, "max": 79 },     // Changed from 45-69
    "overvalued": { "min": 0, "max": 49 }      // Changed from 44
  }
}
```

### Add a New Stat to Track

1. **Update database schema**:
```sql
-- migrations/0002_add_faceoff_percentage.sql
ALTER TABLE season_stats ADD COLUMN faceoff_percentage REAL DEFAULT 0;
```

2. **Update seed data**:
```sql
-- Update existing records
UPDATE season_stats SET faceoff_percentage = 52.5 WHERE player_id = 1;
```

3. **Update value calculation** (`src/value-engine.ts`):
```typescript
// Add to weights in value-config.json
"faceoffWins": 0.1

// Use in calculation
const faceoffContribution = stats.faceoff_percentage * weights.faceoffWins
```

4. **Display in frontend**:
```javascript
// Add to player detail page
<div class="flex justify-between">
  <span class="text-gray-600">Faceoff %:</span>
  <span class="font-semibold">${latestStats.faceoff_percentage}%</span>
</div>
```

## 🐛 Debugging Tips

### API Returns Empty Data
```bash
# Check database has data
npm run db:console:local
> SELECT COUNT(*) FROM players;

# Check API logs
pm2 logs nhl-tracker --nostream
```

### Frontend Not Updating
```javascript
// Add console logs
console.log('Current state:', state)
console.log('API response:', response.data)

// Check browser console (F12)
// Look for errors in Network tab
```

### Database Query Not Working
```typescript
// Test query directly
const result = await DB.prepare('SELECT * FROM players').all()
console.log('Query result:', result)

// Use SQL console
npm run db:console:local
```

### Value Calculation Seems Wrong
```typescript
// Check breakdown in response
const assessment = calculateValueScore(...)
console.log('Breakdown:', assessment.breakdown)

// Verify config values
console.log('Weights:', valueConfig.weights)
```

## 📊 Understanding the Data

### Sample Player: Auston Matthews

**Production**:
- 2023-24: 69 goals, 38 assists, 107 points in 81 games
- Points per game: 1.32
- TOI: 21.5 min/game

**Contract**:
- AAV: $13.25M
- Term: 2024-2028 (4 years)
- Type: Extension
- Clauses: Full NMC (no movement clause)

**Value Assessment**:
- Cost per point: $0.12M (excellent)
- Value score: 100/100 (max)
- Label: Undervalued

**Why undervalued?**
Matthews scores 1.32 points per game but only costs $13.25M. That's only $0.12M per point. Compare to someone like John Tavares who costs $11M for 0.81 PPG ($0.17M per point). Matthews delivers way more value per dollar.

## 🚀 Extension Ideas by Difficulty

### Beginner (1-3 hours)
- [ ] Add more players to seed data
- [ ] Change team colors in UI
- [ ] Add player photos
- [ ] Create a favorites list
- [ ] Add sorting to tables

### Intermediate (1-2 days)
- [ ] Integrate with NHL Stats API for live data
- [ ] Add CSV export functionality
- [ ] Create team comparison view
- [ ] Add user authentication
- [ ] Build a mobile-responsive design

### Advanced (1+ weeks)
- [ ] Implement machine learning predictions (TensorFlow.js)
- [ ] Add real-time game updates
- [ ] Create a trade analyzer
- [ ] Build a salary cap optimizer
- [ ] Add multi-year contract projections

## 📖 Recommended Reading

**APIs & REST**:
- [MDN: Working with APIs](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Client-side_web_APIs/Introduction)
- [REST API Best Practices](https://stackoverflow.blog/2020/03/02/best-practices-for-rest-api-design/)

**Databases**:
- [SQL Tutorial](https://www.sqltutorial.org/)
- [Database Design Basics](https://www.lucidchart.com/pages/database-diagram/database-design)

**TypeScript**:
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html)

**Edge Computing**:
- [What is Edge Computing?](https://www.cloudflare.com/learning/serverless/glossary/what-is-edge-computing/)
- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)

## 💡 Pro Tips

1. **Start Small**: Don't try to add everything at once. Pick one feature and complete it fully.

2. **Test Incrementally**: After each change, test immediately. Don't make 10 changes and then test.

3. **Use Console Logs**: Liberally add `console.log()` statements to understand data flow.

4. **Read Error Messages**: They usually tell you exactly what's wrong.

5. **Use Git**: Commit often with good messages. You can always go back if you break something.

6. **Ask Questions**: Comment your confusion in code. Come back to it later with fresh eyes.

7. **Learn by Breaking**: Change values in the config file and see what happens. Break things on purpose to understand how they work.

## 🤝 Getting Help

**Stuck on SQL?**
- Try your query in the console first: `npm run db:console:local`
- Use `EXPLAIN QUERY PLAN` to see what SQLite is doing

**Stuck on TypeScript?**
- Check the error message - it's usually very specific
- Add explicit types to see what TypeScript expects
- Use `any` temporarily to unblock yourself, then fix later

**Stuck on Frontend?**
- Open browser DevTools (F12)
- Check Console for errors
- Check Network tab to see API calls
- Use debugger; statement to pause execution

**Stuck on Algorithm?**
- Write out the math on paper first
- Test with simple, known values
- Add console.logs for each step
- Compare to expected output

## 🎯 Your First Task

Try this to get comfortable with the codebase:

1. Add your favorite NHL player to `seed.sql`
2. Run `npm run db:reset` to reload data
3. Find them in the UI
4. See their value assessment
5. Generate a contract prediction for them

Good luck, and happy coding! 🏒

---

**Remember**: Every expert was once a beginner. Don't be afraid to experiment, break things, and learn from mistakes. That's how you become a better developer!
