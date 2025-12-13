/**
 * NHL Contract Value Tracker - Main Application
 * Backend API built with Hono framework for Cloudflare Pages
 */

import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import { calculateValueScore, generateValueExplanation } from './value-engine'
import { predictContract } from './prediction-engine'
import type { D1Database } from '@cloudflare/workers-types'

type Bindings = {
  DB: D1Database;
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// ==================== API Routes ====================

/**
 * GET /api/teams
 * Get all NHL teams
 */
app.get('/api/teams', async (c) => {
  const { DB } = c.env
  
  try {
    const result = await DB.prepare(
      'SELECT * FROM teams ORDER BY name'
    ).all()
    
    return c.json({ success: true, data: result.results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

/**
 * GET /api/players
 * Get all players with optional filters
 * Query params: team_id, position, search (name search)
 */
app.get('/api/players', async (c) => {
  const { DB } = c.env
  const teamId = c.req.query('team_id')
  const position = c.req.query('position')
  const search = c.req.query('search')
  
  try {
    let query = `
      SELECT 
        p.*,
        t.name as team_name,
        t.abbreviation as team_abbr,
        c.cap_hit,
        c.start_year,
        c.end_year
      FROM players p
      LEFT JOIN teams t ON p.team_id = t.id
      LEFT JOIN contracts c ON p.id = c.player_id AND c.signing_status = 'Active'
      WHERE 1=1
    `
    
    const params: any[] = []
    
    if (teamId) {
      query += ' AND p.team_id = ?'
      params.push(teamId)
    }
    
    if (position) {
      query += ' AND p.position = ?'
      params.push(position)
    }
    
    if (search) {
      query += ' AND p.name LIKE ?'
      params.push(`%${search}%`)
    }
    
    query += ' ORDER BY p.name'
    
    const result = await DB.prepare(query).bind(...params).all()
    
    return c.json({ success: true, data: result.results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

/**
 * GET /api/players/:id
 * Get detailed player information including stats and contract
 */
app.get('/api/players/:id', async (c) => {
  const { DB } = c.env
  const playerId = c.req.param('id')
  
  try {
    // Get player info
    const playerResult = await DB.prepare(`
      SELECT 
        p.*,
        t.name as team_name,
        t.abbreviation as team_abbr,
        t.conference,
        t.division
      FROM players p
      LEFT JOIN teams t ON p.team_id = t.id
      WHERE p.id = ?
    `).bind(playerId).first()
    
    if (!playerResult) {
      return c.json({ success: false, error: 'Player not found' }, 404)
    }
    
    // Get active contract
    const contractResult = await DB.prepare(`
      SELECT * FROM contracts
      WHERE player_id = ? AND signing_status = 'Active'
      ORDER BY start_year DESC
      LIMIT 1
    `).bind(playerId).first()
    
    // Get season stats
    const statsResult = await DB.prepare(`
      SELECT * FROM season_stats
      WHERE player_id = ?
      ORDER BY season DESC
    `).bind(playerId).all()
    
    // Get value assessment for latest season
    const assessmentResult = await DB.prepare(`
      SELECT * FROM value_assessments
      WHERE player_id = ?
      ORDER BY season DESC
      LIMIT 1
    `).bind(playerId).first()
    
    // Get contract prediction
    const predictionResult = await DB.prepare(`
      SELECT * FROM contract_predictions
      WHERE player_id = ?
      ORDER BY prediction_date DESC
      LIMIT 1
    `).bind(playerId).first()
    
    return c.json({
      success: true,
      data: {
        player: playerResult,
        contract: contractResult,
        stats: statsResult.results,
        assessment: assessmentResult,
        prediction: predictionResult
      }
    })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

/**
 * GET /api/players/:id/stats/:season
 * Get specific season stats for a player
 */
app.get('/api/players/:id/stats/:season', async (c) => {
  const { DB } = c.env
  const playerId = c.req.param('id')
  const season = c.req.param('season')
  
  try {
    const result = await DB.prepare(`
      SELECT * FROM season_stats
      WHERE player_id = ? AND season = ?
    `).bind(playerId, season).first()
    
    if (!result) {
      return c.json({ success: false, error: 'Stats not found' }, 404)
    }
    
    return c.json({ success: true, data: result })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

/**
 * POST /api/calculate-value
 * Calculate value assessment for a player's season
 * Body: { player_id, season }
 */
app.post('/api/calculate-value', async (c) => {
  const { DB } = c.env
  
  try {
    const body = await c.req.json()
    const { player_id, season } = body
    
    // Get player info
    const player = await DB.prepare(`
      SELECT p.*, c.cap_hit
      FROM players p
      LEFT JOIN contracts c ON p.id = c.player_id AND c.signing_status = 'Active'
      WHERE p.id = ?
    `).bind(player_id).first()
    
    if (!player || !player.cap_hit) {
      return c.json({ success: false, error: 'Player or contract not found' }, 404)
    }
    
    // Get season stats
    const stats = await DB.prepare(`
      SELECT * FROM season_stats
      WHERE player_id = ? AND season = ?
    `).bind(player_id, season).first()
    
    if (!stats) {
      return c.json({ success: false, error: 'Stats not found for this season' }, 404)
    }
    
    // Calculate value assessment
    const assessment = calculateValueScore(
      {
        goals: stats.goals as number,
        assists: stats.assists as number,
        points: stats.points as number,
        plus_minus: stats.plus_minus as number,
        toi_per_game: stats.toi_per_game as number,
        games_played: stats.games_played as number,
        hits: stats.hits as number,
        blocks: stats.blocks as number
      },
      {
        position: player.position as string,
        age: player.age as number,
        cap_hit: player.cap_hit as number
      }
    )
    
    // Generate explanation
    const explanation = generateValueExplanation(
      assessment,
      player.name as string,
      {
        goals: stats.goals as number,
        assists: stats.assists as number,
        points: stats.points as number,
        plus_minus: stats.plus_minus as number,
        toi_per_game: stats.toi_per_game as number,
        games_played: stats.games_played as number
      },
      {
        position: player.position as string,
        age: player.age as number,
        cap_hit: player.cap_hit as number
      }
    )
    
    // Save to database
    await DB.prepare(`
      INSERT OR REPLACE INTO value_assessments 
      (player_id, season, contract_id, value_score, value_label, cost_per_point, 
       cost_per_goal, cost_per_60, percentile_rank, calculation_method)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      player_id,
      season,
      null, // contract_id - could be populated if needed
      assessment.value_score,
      assessment.value_label,
      assessment.cost_per_point,
      assessment.cost_per_goal,
      assessment.cost_per_60,
      assessment.percentile_rank,
      assessment.calculation_method
    ).run()
    
    return c.json({
      success: true,
      data: {
        assessment,
        explanation,
        breakdown: assessment.breakdown
      }
    })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

/**
 * POST /api/predict-contract
 * Predict future contract for a player
 * Body: { player_id, use_comparables }
 */
app.post('/api/predict-contract', async (c) => {
  const { DB } = c.env
  
  try {
    const body = await c.req.json()
    const { player_id, use_comparables = true } = body
    
    // Get player info and latest stats
    const player = await DB.prepare(`
      SELECT 
        p.*,
        s.points,
        s.goals,
        s.assists,
        s.games_played,
        s.toi_per_game,
        c.cap_hit
      FROM players p
      LEFT JOIN season_stats s ON p.id = s.player_id
      LEFT JOIN contracts c ON p.id = c.player_id AND c.signing_status = 'Active'
      WHERE p.id = ?
      ORDER BY s.season DESC
      LIMIT 1
    `).bind(player_id).first()
    
    if (!player) {
      return c.json({ success: false, error: 'Player not found' }, 404)
    }
    
    // Get all players for comparables (if using that method)
    let allPlayers: any[] = []
    if (use_comparables) {
      const allPlayersResult = await DB.prepare(`
        SELECT 
          p.id,
          p.name,
          p.age,
          p.position,
          s.points,
          s.goals,
          s.assists,
          s.games_played,
          s.toi_per_game,
          c.cap_hit
        FROM players p
        JOIN season_stats s ON p.id = s.player_id
        LEFT JOIN contracts c ON p.id = c.player_id AND c.signing_status = 'Active'
        WHERE s.season = '2023-24' AND s.games_played >= 50
      `).all()
      
      allPlayers = allPlayersResult.results as any[]
    }
    
    // Predict contract
    const prediction = predictContract(
      {
        id: player.id as number,
        name: player.name as string,
        age: player.age as number,
        position: player.position as string,
        points: player.points as number,
        goals: player.goals as number,
        assists: player.assists as number,
        games_played: player.games_played as number,
        toi_per_game: player.toi_per_game as number,
        cap_hit: player.cap_hit as number
      },
      allPlayers,
      use_comparables
    )
    
    // Save prediction to database
    await DB.prepare(`
      INSERT INTO contract_predictions
      (player_id, predicted_aav, predicted_term, confidence_level, 
       comparable_players, prediction_method, model_features)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      player_id,
      prediction.predicted_aav,
      prediction.predicted_term,
      prediction.confidence_level,
      JSON.stringify(prediction.comparable_players),
      prediction.prediction_method,
      JSON.stringify({})
    ).run()
    
    return c.json({
      success: true,
      data: prediction
    })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

/**
 * GET /api/value-assessments
 * Get all value assessments with optional filters
 * Query params: value_label, season, limit
 */
app.get('/api/value-assessments', async (c) => {
  const { DB } = c.env
  const valueLabel = c.req.query('value_label')
  const season = c.req.query('season') || '2023-24'
  const limit = parseInt(c.req.query('limit') || '50')
  
  try {
    let query = `
      SELECT 
        v.*,
        p.name as player_name,
        p.position,
        p.age,
        t.abbreviation as team_abbr,
        c.cap_hit,
        s.points,
        s.games_played
      FROM value_assessments v
      JOIN players p ON v.player_id = p.id
      JOIN teams t ON p.team_id = t.id
      LEFT JOIN contracts c ON p.id = c.player_id AND c.signing_status = 'Active'
      LEFT JOIN season_stats s ON v.player_id = s.player_id AND v.season = s.season
      WHERE v.season = ?
    `
    
    const params: any[] = [season]
    
    if (valueLabel) {
      query += ' AND v.value_label = ?'
      params.push(valueLabel)
    }
    
    query += ' ORDER BY v.value_score DESC LIMIT ?'
    params.push(limit)
    
    const result = await DB.prepare(query).bind(...params).all()
    
    return c.json({ success: true, data: result.results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

/**
 * GET /api/dashboard-stats
 * Get summary statistics for the dashboard
 */
app.get('/api/dashboard-stats', async (c) => {
  const { DB } = c.env
  
  try {
    // Total players
    const totalPlayers = await DB.prepare('SELECT COUNT(*) as count FROM players').first()
    
    // Total contracts
    const totalContracts = await DB.prepare(
      "SELECT COUNT(*) as count FROM contracts WHERE signing_status = 'Active'"
    ).first()
    
    // Value distribution
    const valueDistribution = await DB.prepare(`
      SELECT 
        value_label,
        COUNT(*) as count
      FROM value_assessments
      WHERE season = '2023-24'
      GROUP BY value_label
    `).all()
    
    // Average cap hit by position
    const avgCapByPosition = await DB.prepare(`
      SELECT 
        p.position,
        AVG(c.cap_hit) as avg_cap_hit,
        COUNT(*) as count
      FROM players p
      JOIN contracts c ON p.id = c.player_id AND c.signing_status = 'Active'
      GROUP BY p.position
    `).all()
    
    return c.json({
      success: true,
      data: {
        total_players: totalPlayers?.count || 0,
        total_contracts: totalContracts?.count || 0,
        value_distribution: valueDistribution.results,
        avg_cap_by_position: avgCapByPosition.results
      }
    })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// ==================== Frontend Routes ====================

/**
 * GET /
 * Main application page
 */
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>NHL Contract Value Tracker</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
    </head>
    <body class="bg-gray-50">
        <div id="app">
            <!-- App will be rendered here by JavaScript -->
        </div>
        
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `)
})

export default app
