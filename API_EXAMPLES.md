# NHL Contract Tracker - API Examples

This document provides example requests and responses for all API endpoints.

## Base URL
```
Local: http://localhost:3000/api
Production: https://nhl-contract-tracker.pages.dev/api
```

## Endpoints

### 1. Get All Teams

**Request:**
```bash
GET /api/teams
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Toronto Maple Leafs",
      "abbreviation": "TOR",
      "conference": "Eastern",
      "division": "Atlantic",
      "city": "Toronto",
      "created_at": "2025-12-09 00:45:49"
    },
    ...
  ]
}
```

### 2. Get All Players

**Request:**
```bash
GET /api/players
```

**With Filters:**
```bash
GET /api/players?team_id=1&position=C&search=Matthews
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Auston Matthews",
      "position": "C",
      "team_id": 1,
      "age": 27,
      "handedness": "L",
      "height_inches": 75,
      "weight_lbs": 220,
      "birth_date": "1997-09-17",
      "nationality": "USA",
      "team_name": "Toronto Maple Leafs",
      "team_abbr": "TOR",
      "cap_hit": 13.25,
      "start_year": 2024,
      "end_year": 2028
    }
  ]
}
```

### 3. Get Player Details

**Request:**
```bash
GET /api/players/1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "player": {
      "id": 1,
      "name": "Auston Matthews",
      "position": "C",
      "team_id": 1,
      "age": 27,
      "team_name": "Toronto Maple Leafs",
      "team_abbr": "TOR",
      "conference": "Eastern",
      "division": "Atlantic"
    },
    "contract": {
      "id": 1,
      "player_id": 1,
      "team_id": 1,
      "start_year": 2024,
      "end_year": 2028,
      "cap_hit": 13.25,
      "total_value": 53.0,
      "signing_date": "2024-08-01",
      "signing_age": 26,
      "contract_type": "Extension",
      "clauses": "Full NMC",
      "signing_status": "Active"
    },
    "stats": [
      {
        "id": 1,
        "player_id": 1,
        "season": "2023-24",
        "games_played": 81,
        "goals": 69,
        "assists": 38,
        "points": 107,
        "plus_minus": 22,
        "toi_per_game": 21.5,
        "shooting_percentage": 20.0,
        "hits": 98,
        "blocks": 42
      }
    ],
    "assessment": null,
    "prediction": null
  }
}
```

### 4. Calculate Player Value

**Request:**
```bash
POST /api/calculate-value
Content-Type: application/json

{
  "player_id": 1,
  "season": "2023-24"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "assessment": {
      "value_score": 100.0,
      "value_label": "Undervalued",
      "cost_per_point": 0.12,
      "cost_per_goal": 0.19,
      "cost_per_60": 0.457,
      "percentile_rank": 100,
      "calculation_method": "Production-based value assessment with position and age adjustments",
      "breakdown": {
        "raw_production_score": 229.7,
        "position_adjusted_score": 229.7,
        "age_adjusted_score": 229.7,
        "efficiency_score": 17.3,
        "normalized_score": 100.0
      }
    },
    "explanation": "Auston Matthews is performing exceptionally well relative to their $13.25M cap hit. With 1.32 points per game and a value score of 100/100, they are delivering great value for the team. Their cost per point ($0.12M) is excellent.",
    "breakdown": {
      "raw_production_score": 229.7,
      "position_adjusted_score": 229.7,
      "age_adjusted_score": 229.7,
      "efficiency_score": 17.3,
      "normalized_score": 100.0
    }
  }
}
```

### 5. Predict Contract

**Request:**
```bash
POST /api/predict-contract
Content-Type: application/json

{
  "player_id": 17,
  "use_comparables": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "predicted_aav": 9.5,
    "predicted_term": 8,
    "confidence_level": "Medium",
    "comparable_players": [
      {
        "name": "Matthew Tkachuk",
        "similarity_score": 94,
        "aav": 9.5,
        "term": 5
      }
    ],
    "prediction_method": "Comparables-based prediction",
    "explanation": "Based on 1 comparable players with similar age, position, and production, Jason Robertson (0.98 PPG, age 25) is projected to sign a 8-year contract worth $9.50M AAV. Most similar: Matthew Tkachuk (1.07 PPG, $9.5M AAV)."
  }
}
```

### 6. Get Value Assessments

**Request:**
```bash
GET /api/value-assessments?value_label=Undervalued&season=2023-24&limit=10
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "player_id": 1,
      "season": "2023-24",
      "value_score": 100.0,
      "value_label": "Undervalued",
      "cost_per_point": 0.12,
      "cost_per_goal": 0.19,
      "player_name": "Auston Matthews",
      "position": "C",
      "age": 27,
      "team_abbr": "TOR",
      "cap_hit": 13.25,
      "points": 107,
      "games_played": 81
    }
  ]
}
```

### 7. Get Dashboard Statistics

**Request:**
```bash
GET /api/dashboard-stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total_players": 26,
    "total_contracts": 26,
    "value_distribution": [
      {
        "value_label": "Undervalued",
        "count": 8
      },
      {
        "value_label": "Fair Value",
        "count": 12
      },
      {
        "value_label": "Overvalued",
        "count": 6
      }
    ],
    "avg_cap_by_position": [
      {
        "position": "C",
        "avg_cap_hit": 10.5,
        "count": 10
      },
      {
        "position": "D",
        "avg_cap_hit": 8.2,
        "count": 5
      }
    ]
  }
}
```

## Error Responses

### Player Not Found
```json
{
  "success": false,
  "error": "Player not found"
}
```

### Missing Required Parameters
```json
{
  "success": false,
  "error": "player_id and season are required"
}
```

### Database Error
```json
{
  "success": false,
  "error": "Database error: [error message]"
}
```

## Value Label Definitions

- **Undervalued** (Score 70-100): Player is performing significantly better than their cap hit suggests. Great value for the team.
- **Fair Value** (Score 45-69): Player's performance aligns with their cap hit. Getting what you pay for.
- **Overvalued** (Score 0-44): Player is not producing enough to justify their cap hit. May be overpaid or declining.

## Prediction Confidence Levels

- **High**: 3+ comparable players with average similarity > 85%
- **Medium**: 2-3 comparable players with average similarity > 75%
- **Low**: 0-1 comparable players or low similarity scores

## Common Use Cases

### Find All Undervalued Centers
```bash
curl "http://localhost:3000/api/value-assessments?value_label=Undervalued&season=2023-24" | jq '.data[] | select(.position == "C")'
```

### Compare Two Players
```bash
# Get player 1
curl http://localhost:3000/api/players/1

# Get player 2
curl http://localhost:3000/api/players/6

# Calculate value for both
curl -X POST http://localhost:3000/api/calculate-value -H "Content-Type: application/json" -d '{"player_id": 1, "season": "2023-24"}'
curl -X POST http://localhost:3000/api/calculate-value -H "Content-Type: application/json" -d '{"player_id": 6, "season": "2023-24"}'
```

### Get Team Roster
```bash
# Find team ID
curl http://localhost:3000/api/teams | jq '.data[] | select(.abbreviation == "TOR")'

# Get all players for that team
curl "http://localhost:3000/api/players?team_id=1"
```

## Rate Limits

Currently no rate limits on local development. Production deployment on Cloudflare Pages will have automatic rate limiting based on your Cloudflare plan.

## CORS

CORS is enabled for all `/api/*` routes, so you can call these endpoints from any frontend application.
