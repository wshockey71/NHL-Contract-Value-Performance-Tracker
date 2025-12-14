# NHL Contract Value Tracker

A fully functional web application for tracking NHL player contracts and analyzing their value based on performance metrics. Built with modern edge technology for fast, global performance.

## 🎯 Project Overview

**Goal**: Help hockey fans, analysts, and students understand whether NHL players are undervalued, fairly valued, or overvalued based on their statistical performance versus their salary cap hit.

**Tech Stack**:
- **Backend**: Hono (lightweight web framework) + TypeScript
- **Frontend**: Vanilla JavaScript + Tailwind CSS + Chart.js
- **Database**: Cloudflare D1 (SQLite)
- **Deployment**: Cloudflare Pages (edge deployment)
- **Development**: PM2 process manager

## ✨ Features

### Currently Implemented ✅

1. **Player & Contract Database**
   - Complete database schema with teams, players, contracts, and season stats
   - Real NHL data for 26+ players across multiple teams
   - Support for multiple seasons per player
   - Contract details including AAV, term, clauses

2. **Value Assessment Engine**
   - Transparent, configurable algorithm for calculating player value
   - Considers: goals, assists, points, TOI, +/-, hits, blocks
   - Position-based adjustments (defensemen vs. forwards)
   - Age factor adjustments (prime years vs. decline)
   - Three classifications: **Undervalued**, **Fair Value**, **Overvalued**
   - Detailed value metrics: cost per point, cost per goal, cost per 60 minutes

3. **Contract Prediction Module**
   - **Comparables method**: Finds similar players and averages their contracts
   - **Regression method**: Statistical model based on production metrics
   - Predicts both AAV (average annual value) and contract term
   - Confidence levels: High, Medium, Low
   - Shows top comparable players with similarity scores

4. **Modern Web UI**
   - Clean, responsive design with Tailwind CSS
   - Home page with search and filtering (by team, position, value label)
   - Player list view with sortable columns
   - Detailed player pages with:
     - Bio and contract information
     - Current season statistics
     - Value assessment with explanation
     - Predicted next contract
     - Season-by-season stats table
     - Performance trend chart (points, goals, assists vs. cap hit)

5. **RESTful API**
   - `/api/teams` - Get all NHL teams
   - `/api/players` - Get players with filters
   - `/api/players/:id` - Get player details
   - `/api/calculate-value` - Calculate value assessment
   - `/api/predict-contract` - Generate contract prediction
   - `/api/value-assessments` - Get assessments with filters

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Git

### Installation & Setup

```bash
# Clone or navigate to the project
cd /home/user/webapp

# Install dependencies (already done)
npm install

# Initialize and seed database
npm run db:migrate:local  # Apply schema
npm run db:seed          # Load sample data

# Build the project
npm run build

# Start development server
npm run dev:sandbox

## ✅ Verification

To verify the installation and API health:

```bash
# Verify v1 endpoints and basic health
npm run verify
```

This script checks:
- Home page accessibility
- API endpoints (Teams, Players, Dashboard)
- Response structure validity

# Or use PM2 (recommended)
pm2 start ecosystem.config.cjs
pm2 logs nhl-tracker --nostream
```

### Access the Application

**Local Development**: http://localhost:3000
**Public URL**: https://3000-i61x4j5tdbmpo5gj1t7pr-2e77fc33.sandbox.novita.ai

## 📊 Data Architecture

### Database Schema

**Tables**:
1. **teams** - NHL teams (name, abbreviation, conference, division)
2. **players** - Player profiles (name, position, age, team, physical stats)
3. **contracts** - Contract details (AAV, term, clauses, status)
4. **season_stats** - Per-season statistics (goals, assists, TOI, advanced metrics)
5. **value_assessments** - Calculated value scores and labels
6. **contract_predictions** - Predicted future contracts

**Storage**: Cloudflare D1 (distributed SQLite database)

### Sample Data Included

- **20 NHL teams** across all divisions
- **26 real NHL players** including stars like:
  - Connor McDavid (EDM) - $12.5M AAV
  - Auston Matthews (TOR) - $13.25M AAV
  - Nathan MacKinnon (COL) - $12.6M AAV
  - Nikita Kucherov (TBL) - $9.5M AAV
  - And many more...
- **Multiple seasons** of statistics per player (2021-22 through 2023-24)
- **Real contract data** with accurate AAVs and terms

## 🔧 Configuration

### Value Assessment Formula

Edit `value-config.json` to customize the value calculation:

```json
{
  "weights": {
    "goals": 1.5,        // Goal scoring weight
    "assists": 1.0,      // Playmaking weight
    "points": 0.5,       // Overall production
    "toi": 0.3,          // Ice time importance
    "plusMinus": 0.2,    // Defensive play
    "hits": 0.05,        // Physical play
    "blocks": 0.05       // Shot blocking
  },
  "thresholds": {
    "undervalued": { "min": 70, "max": 100 },
    "fairValue": { "min": 45, "max": 69 },
    "overvalued": { "min": 0, "max": 44 }
  }
}
```

### Algorithm Explanation

**Value Score Calculation**:
1. Calculate production score from weighted stats
2. Apply position adjustment (defensemen get 1.2x multiplier)
3. Apply age factor (prime years 23-27 get 1.0x)
4. Calculate efficiency: `production / cap_hit`
5. Normalize to 0-100 scale using league averages
6. Assign label based on thresholds

**Prediction Methods**:
- **Comparables**: Finds players within 3 years of age, same position, similar PPG, and averages their contracts
- **Regression**: Simple linear model using age, PPG, TOI, and position as features

## 📁 Project Structure

```
webapp/
├── src/
│   ├── index.tsx              # Main Hono application with API routes
│   ├── value-engine.ts        # Value assessment algorithm
│   └── prediction-engine.ts   # Contract prediction logic
├── public/static/
│   └── app.js                 # Frontend JavaScript application
├── migrations/
│   └── 0001_initial_schema.sql # Database schema
├── seed.sql                    # Sample data
├── value-config.json           # Algorithm configuration
├── ecosystem.config.cjs        # PM2 configuration
├── wrangler.jsonc              # Cloudflare configuration
├── package.json                # Dependencies and scripts
└── README.md                   # This file
```

## 🔍 API Examples

### Get all players
```bash
curl http://localhost:3000/api/players
```

### Search for a player
```bash
curl "http://localhost:3000/api/players?search=McDavid"
```

### Filter by team
```bash
curl "http://localhost:3000/api/players?team_id=1"
```

### Get player details
```bash
curl http://localhost:3000/api/players/6
```

### Calculate value for a player
```bash
curl -X POST http://localhost:3000/api/calculate-value \
  -H "Content-Type: application/json" \
  -d '{"player_id": 6, "season": "2023-24"}'
```

### Predict contract
```bash
curl -X POST http://localhost:3000/api/predict-contract \
  -H "Content-Type: application/json" \
  -d '{"player_id": 6, "use_comparables": true}'
```

## 🎓 For College Students: How to Extend This Project

### Easy Extensions
1. **Add more players**: Edit `seed.sql` to include your favorite players
2. **Tweak the algorithm**: Modify `value-config.json` to change weights
3. **Add new stats**: Update database schema to include Corsi, Fenwick, xG, etc.
4. **Change thresholds**: Adjust what defines "undervalued" vs "overvalued"

### Medium Extensions
1. **Add NHL API integration**: Fetch live stats from the official NHL API
2. **Add team comparisons**: Compare whole team rosters and cap situations
3. **Historical trends**: Track how value assessments change over time
4. **Export reports**: Generate PDF or CSV reports of value assessments

### Advanced Extensions
1. **Machine Learning**: Use TensorFlow.js for more sophisticated predictions
2. **Real-time updates**: Add WebSocket support for live game stat updates
3. **Multi-year projections**: Project contract value over entire contract term
4. **Cap space optimizer**: Suggest optimal roster configurations within cap limits
5. **Trade analyzer**: Evaluate trade proposals based on value assessments

### Code Organization Tips

**Value Engine** (`src/value-engine.ts`):
- All value calculation logic is here
- Well-commented with step-by-step algorithm
- Easy to modify weights and factors
- Returns detailed breakdown for debugging

**Prediction Engine** (`src/prediction-engine.ts`):
- Two methods: comparables and regression
- Modular design - easy to add new prediction methods
- Similarity scoring is customizable
- Clear documentation of each step

**API Routes** (`src/index.tsx`):
- RESTful design following best practices
- Error handling included
- Easy to add new endpoints
- TypeScript types for safety

## 📊 Database Commands

```bash
# Reset database (delete all data and reapply schema)
npm run db:reset

# Apply migrations to production
npm run db:migrate:prod

# Execute SQL commands locally
npm run db:console:local

# Execute SQL commands in production
npm run db:console:prod

# Seed data
npm run db:seed
```

## 🚀 CI & Deployment

### Continuous Integration
This project uses GitHub Actions to ensure code quality. On every push and Pull Request to `main` or `ag-complete-v1`, the workflow:
1. Installs dependencies clean (`npm ci`)
2. Runs verification checks (`npm run verify`)
3. Builds the project (`npm run build`)


### Deploy to Cloudflare Pages

```bash
# Build the project
npm run build

# Deploy to production
npm run deploy:prod
```

Your app will be available at: `https://nhl-contract-tracker.pages.dev`

### Environment Setup

For production deployment:
1. Create a Cloudflare account
2. Install Wrangler CLI: `npm install -g wrangler`
3. Login: `wrangler login`
4. Create D1 database: `wrangler d1 create nhl-db-production`
5. Update `wrangler.jsonc` with the database ID
6. Deploy: `npm run deploy:prod`

## 🛠️ Development Commands

```bash
# Start development server (sandbox)
npm run dev:sandbox

# Build for production
npm run build

# Preview production build locally
npm run preview

# Clean port 3000
npm run clean-port

# Test API
npm run test

# PM2 commands
pm2 start ecosystem.config.cjs  # Start
pm2 logs nhl-tracker            # View logs
pm2 restart nhl-tracker         # Restart
pm2 stop nhl-tracker            # Stop
pm2 delete nhl-tracker          # Remove
```

## 📝 Features Not Yet Implemented

1. **Live NHL API Integration**
   - Currently uses static seed data
   - Could integrate with NHL Stats API for real-time updates
   - API endpoint: `https://statsapi.web.nhl.com/api/v1/`

2. **Advanced Statistical Models**
   - Current prediction is simple linear model
   - Could implement Ridge/Lasso regression
   - Could use TensorFlow.js for neural networks

3. **Goalie-Specific Metrics**
   - Database supports goalie stats (wins, saves, GAA, SV%)
   - Frontend doesn't yet display goalie-specific views
   - Value calculation needs goalie-specific formula

4. **Multi-Season Projections**
   - Currently predicts one future contract
   - Could project value over entire contract term
   - Could show aging curves and decline projections

5. **Team Salary Cap Management**
   - Could add team cap space tracker
   - Could show cap allocation by position
   - Could suggest optimal roster moves

## 🎯 Recommended Next Steps

1. **Short-term** (1-2 hours):
   - Add more players to seed data
   - Customize value formula for your preferences
   - Add team logos to UI

2. **Medium-term** (1-2 days):
   - Integrate NHL Stats API for live data
   - Add user accounts and saved player lists
   - Implement CSV export functionality

3. **Long-term** (1+ weeks):
   - Build mobile app with React Native
   - Add machine learning predictions
   - Create team roster optimizer
   - Add trade analyzer feature

## 📄 License

This is a student project for educational purposes. NHL team names, player names, and statistics are used for educational demonstration only.

## 🤝 Contributing

This project is designed to be easy to extend for college students learning web development. Feel free to:
- Add new features
- Improve the algorithm
- Enhance the UI
- Add more data

## 📧 Support

For questions about the codebase:
1. Read the inline comments in the source code
2. Check the algorithm documentation in `value-config.json`
3. Review the database schema in `migrations/0001_initial_schema.sql`

## 🏆 Current Status

✅ **Deployment Status**: Active and running
✅ **Database Status**: Initialized with 26 players and full stats
✅ **API Status**: All endpoints functional
✅ **Frontend Status**: Fully responsive and interactive

**Last Updated**: December 9, 2025

---

Built with ❤️ for hockey fans and data nerds by a fellow college student learning web development.
