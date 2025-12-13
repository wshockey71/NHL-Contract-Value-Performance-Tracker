/**
 * NHL Contract Value Assessment Engine
 * 
 * This module calculates whether a player is undervalued, fairly valued, or overvalued
 * based on their performance metrics compared to their cap hit.
 * 
 * The algorithm considers:
 * - Production stats (goals, assists, points, TOI)
 * - Position adjustments (defensemen weighted differently than forwards)
 * - Age factors (prime years vs. decline years)
 * - Cap hit efficiency
 * 
 * Configuration can be modified in value-config.json
 */

import valueConfig from '../value-config.json';

export interface PlayerStats {
  goals: number;
  assists: number;
  points: number;
  plus_minus: number;
  toi_per_game: number;
  games_played: number;
  hits?: number;
  blocks?: number;
}

export interface PlayerInfo {
  position: string;
  age: number;
  cap_hit: number;
}

export interface ValueAssessment {
  value_score: number;
  value_label: 'Undervalued' | 'Fair Value' | 'Overvalued';
  cost_per_point: number;
  cost_per_goal: number;
  cost_per_60: number;
  percentile_rank: number;
  calculation_method: string;
  breakdown: {
    raw_production_score: number;
    position_adjusted_score: number;
    age_adjusted_score: number;
    efficiency_score: number;
    normalized_score: number;
  };
}

/**
 * Main function to calculate player contract value
 */
export function calculateValueScore(
  stats: PlayerStats,
  playerInfo: PlayerInfo
): ValueAssessment {
  const config = valueConfig.valueAssessment;
  
  // Step 1: Calculate raw production score
  // Weights different stats based on importance
  const rawProductionScore = calculateProductionScore(stats, config.weights);
  
  // Step 2: Apply position adjustment
  // Defensemen get a multiplier since they typically score less
  const positionMultiplier = getPositionMultiplier(playerInfo.position, config.positionAdjustments);
  const positionAdjustedScore = rawProductionScore * positionMultiplier;
  
  // Step 3: Apply age factor
  // Players in their prime (23-27) get full value, others are adjusted
  const ageFactor = getAgeFactor(playerInfo.age, config.ageFactors);
  const ageAdjustedScore = positionAdjustedScore * ageFactor;
  
  // Step 4: Calculate cost efficiency
  // How much production per dollar of cap hit
  const efficiencyScore = ageAdjustedScore / playerInfo.cap_hit;
  
  // Step 5: Normalize to 0-100 scale
  // Compare against league averages
  const normalizedScore = normalizeScore(efficiencyScore, config.leagueAverages);
  
  // Step 6: Determine value label
  const valueLabel = getValueLabel(normalizedScore, config.thresholds);
  
  // Calculate additional metrics
  const costPerPoint = stats.points > 0 ? playerInfo.cap_hit / stats.points : 999;
  const costPerGoal = stats.goals > 0 ? playerInfo.cap_hit / stats.goals : 999;
  const totalTOI = stats.toi_per_game * stats.games_played;
  const costPer60 = totalTOI > 0 ? (playerInfo.cap_hit / totalTOI) * 60 : 999;
  
  // Percentile rank (simplified - in real implementation would compare to all players)
  const percentileRank = Math.min(100, Math.max(0, normalizedScore));
  
  return {
    value_score: Math.round(normalizedScore * 10) / 10,
    value_label: valueLabel,
    cost_per_point: Math.round(costPerPoint * 100) / 100,
    cost_per_goal: Math.round(costPerGoal * 100) / 100,
    cost_per_60: Math.round(costPer60 * 1000) / 1000,
    percentile_rank: Math.round(percentileRank),
    calculation_method: 'Production-based value assessment with position and age adjustments',
    breakdown: {
      raw_production_score: Math.round(rawProductionScore * 10) / 10,
      position_adjusted_score: Math.round(positionAdjustedScore * 10) / 10,
      age_adjusted_score: Math.round(ageAdjustedScore * 10) / 10,
      efficiency_score: Math.round(efficiencyScore * 10) / 10,
      normalized_score: Math.round(normalizedScore * 10) / 10
    }
  };
}

/**
 * Calculate production score based on weighted stats
 */
function calculateProductionScore(stats: PlayerStats, weights: any): number {
  // Base production: goals and assists with different weights
  const baseProduction = 
    (stats.goals * weights.goals) +
    (stats.assists * weights.assists) +
    (stats.points * weights.points);
  
  // Plus/minus contribution (can be negative)
  const plusMinusContribution = stats.plus_minus * weights.plusMinus;
  
  // Time on ice factor (normalized to per-game basis)
  // Players with more TOI should generate more value
  const toiFactor = (stats.toi_per_game / 20) * weights.toi * stats.games_played;
  
  // Physical play contribution (hits and blocks)
  const physicalContribution = 
    ((stats.hits || 0) * weights.hits) +
    ((stats.blocks || 0) * weights.blocks);
  
  // Games played adjustment - pro-rate to 82 games
  const gamesAdjustment = stats.games_played / 82;
  
  const totalScore = (
    baseProduction + 
    plusMinusContribution + 
    toiFactor + 
    physicalContribution
  ) * gamesAdjustment;
  
  return Math.max(0, totalScore); // Don't allow negative scores
}

/**
 * Get position-based multiplier
 * Defensemen and goalies are valued differently than forwards
 */
function getPositionMultiplier(position: string, adjustments: any): number {
  return adjustments[position] || 1.0;
}

/**
 * Get age-based factor
 * Prime years (23-27) get full value, younger/older players are adjusted
 */
function getAgeFactor(age: number, factors: any): number {
  if (age <= 22) return factors['18-22'];
  if (age <= 27) return factors['23-27'];
  if (age <= 30) return factors['28-30'];
  if (age <= 33) return factors['31-33'];
  return factors['34+'];
}

/**
 * Normalize score to 0-100 scale using league averages
 */
function normalizeScore(efficiencyScore: number, leagueAvgs: any): number {
  // Calculate expected efficiency for an average player
  const avgEfficiency = leagueAvgs.avgPoints / leagueAvgs.avgCapHit;
  
  // Normalize: player's efficiency vs. league average
  // Score of 50 = league average
  // Score > 70 = significantly better value (undervalued)
  // Score < 45 = significantly worse value (overvalued)
  const normalizedScore = (efficiencyScore / avgEfficiency) * 50;
  
  // Cap at 100
  return Math.min(100, Math.max(0, normalizedScore));
}

/**
 * Determine value label based on thresholds
 */
function getValueLabel(
  score: number, 
  thresholds: any
): 'Undervalued' | 'Fair Value' | 'Overvalued' {
  if (score >= thresholds.undervalued.min) {
    return 'Undervalued';
  } else if (score >= thresholds.fairValue.min) {
    return 'Fair Value';
  } else {
    return 'Overvalued';
  }
}

/**
 * Generate human-readable explanation of the value assessment
 */
export function generateValueExplanation(
  assessment: ValueAssessment,
  playerName: string,
  stats: PlayerStats,
  playerInfo: PlayerInfo
): string {
  const ppg = (stats.points / stats.games_played).toFixed(2);
  const capM = (playerInfo.cap_hit).toFixed(2);
  
  let explanation = `${playerName} `;
  
  switch (assessment.value_label) {
    case 'Undervalued':
      explanation += `is performing exceptionally well relative to their $${capM}M cap hit. `;
      explanation += `With ${ppg} points per game and a value score of ${assessment.value_score}/100, `;
      explanation += `they are delivering great value for the team. `;
      explanation += `Their cost per point ($${assessment.cost_per_point.toFixed(2)}M) is excellent.`;
      break;
      
    case 'Fair Value':
      explanation += `is providing fair value for their $${capM}M cap hit. `;
      explanation += `With ${ppg} points per game and a value score of ${assessment.value_score}/100, `;
      explanation += `their performance aligns with their contract. `;
      explanation += `They are contributing as expected for their salary.`;
      break;
      
    case 'Overvalued':
      explanation += `may be overpaid relative to their current production. `;
      explanation += `With ${ppg} points per game and a value score of ${assessment.value_score}/100, `;
      explanation += `their $${capM}M cap hit is high compared to their output. `;
      if (playerInfo.age > 30) {
        explanation += `Age (${playerInfo.age}) may be a factor in declining production.`;
      } else {
        explanation += `They may need to increase production to justify the contract.`;
      }
      break;
  }
  
  return explanation;
}
