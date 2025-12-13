/**
 * NHL Contract Prediction Engine
 * 
 * This module predicts future contract values (AAV and term) for players
 * based on two methods:
 * 1. Comparables - Finding similar players and using their contracts
 * 2. Simple regression - Using statistical model based on performance metrics
 * 
 * The prediction considers:
 * - Player age and position
 * - Recent performance trends
 * - Comparable player contracts
 * - Market conditions
 */

import valueConfig from '../value-config.json';

export interface PlayerProfile {
  id: number;
  name: string;
  age: number;
  position: string;
  points: number;
  goals: number;
  assists: number;
  games_played: number;
  toi_per_game: number;
  cap_hit?: number;
}

export interface ContractPrediction {
  predicted_aav: number;
  predicted_term: number;
  confidence_level: 'Low' | 'Medium' | 'High';
  comparable_players: Array<{
    name: string;
    similarity_score: number;
    aav: number;
    term: number;
  }>;
  prediction_method: string;
  explanation: string;
}

export interface ComparablePlayer {
  id: number;
  name: string;
  age: number;
  position: string;
  points_per_game: number;
  cap_hit: number;
  contract_term: number;
  similarity_score: number;
}

/**
 * Main function to predict future contract
 */
export function predictContract(
  player: PlayerProfile,
  allPlayers: PlayerProfile[],
  useComparables: boolean = true
): ContractPrediction {
  const config = valueConfig.valueAssessment.prediction;
  
  if (useComparables) {
    return predictUsingComparables(player, allPlayers, config);
  } else {
    return predictUsingRegression(player, config);
  }
}

/**
 * Predict contract using comparable players method
 * Finds similar players and averages their contract values
 */
function predictUsingComparables(
  player: PlayerProfile,
  allPlayers: PlayerProfile[],
  config: any
): ContractPrediction {
  // Find comparable players
  const comparables = findComparablePlayers(player, allPlayers, config.comparableCriteria);
  
  if (comparables.length === 0) {
    // Fallback to regression if no comparables found
    return predictUsingRegression(player, config);
  }
  
  // Calculate weighted average AAV based on similarity scores
  let totalWeightedAAV = 0;
  let totalWeightedTerm = 0;
  let totalWeight = 0;
  
  comparables.forEach(comp => {
    totalWeightedAAV += comp.cap_hit * comp.similarity_score;
    totalWeightedTerm += comp.contract_term * comp.similarity_score;
    totalWeight += comp.similarity_score;
  });
  
  const predictedAAV = totalWeightedAAV / totalWeight;
  const predictedTerm = Math.round(totalWeightedTerm / totalWeight);
  
  // Adjust for age - younger players get longer terms
  const ageAdjustedTerm = adjustTermForAge(predictedTerm, player.age, config.contractLengthFactors);
  
  // Determine confidence based on number and quality of comparables
  const confidence = determineConfidence(comparables);
  
  // Generate explanation
  const explanation = generateComparablesExplanation(
    player,
    comparables,
    predictedAAV,
    ageAdjustedTerm
  );
  
  return {
    predicted_aav: Math.round(predictedAAV * 100) / 100,
    predicted_term: ageAdjustedTerm,
    confidence_level: confidence,
    comparable_players: comparables.map(c => ({
      name: c.name,
      similarity_score: Math.round(c.similarity_score * 100),
      aav: c.cap_hit,
      term: c.contract_term
    })),
    prediction_method: 'Comparables-based prediction',
    explanation
  };
}

/**
 * Find players similar to the target player
 */
function findComparablePlayers(
  player: PlayerProfile,
  allPlayers: PlayerProfile[],
  criteria: any
): ComparablePlayer[] {
  const comparables: ComparablePlayer[] = [];
  
  const playerPPG = player.points / player.games_played;
  
  for (const candidate of allPlayers) {
    // Skip the player themselves
    if (candidate.id === player.id) continue;
    
    // Must have a contract (cap_hit)
    if (!candidate.cap_hit) continue;
    
    // Must play same position (if required)
    if (criteria.positionMatch && candidate.position !== player.position) continue;
    
    // Must meet minimum games played
    if (candidate.games_played < criteria.minGamesPlayed) continue;
    
    // Must be within age range
    const ageDiff = Math.abs(candidate.age - player.age);
    if (ageDiff > criteria.maxAgeDifference) continue;
    
    // Calculate similarity score
    const similarity = calculateSimilarity(player, candidate);
    
    // Must meet minimum similarity threshold
    if (similarity < criteria.minSimilarityScore) continue;
    
    comparables.push({
      id: candidate.id,
      name: candidate.name,
      age: candidate.age,
      position: candidate.position,
      points_per_game: candidate.points / candidate.games_played,
      cap_hit: candidate.cap_hit,
      contract_term: 5, // Default term, should be pulled from actual contract data
      similarity_score: similarity
    });
  }
  
  // Sort by similarity (highest first) and take top 5
  return comparables
    .sort((a, b) => b.similarity_score - a.similarity_score)
    .slice(0, 5);
}

/**
 * Calculate similarity score between two players (0-1 scale)
 */
function calculateSimilarity(player1: PlayerProfile, player2: PlayerProfile): number {
  const p1PPG = player1.points / player1.games_played;
  const p2PPG = player2.points / player2.games_played;
  
  const p1GPG = player1.goals / player1.games_played;
  const p2GPG = player2.goals / player2.games_played;
  
  // Points per game similarity (most important)
  const ppgDiff = Math.abs(p1PPG - p2PPG);
  const ppgSimilarity = Math.max(0, 1 - (ppgDiff / 2)); // Normalize
  
  // Goals per game similarity
  const gpgDiff = Math.abs(p1GPG - p2GPG);
  const gpgSimilarity = Math.max(0, 1 - (gpgDiff / 1)); // Normalize
  
  // Age similarity
  const ageDiff = Math.abs(player1.age - player2.age);
  const ageSimilarity = Math.max(0, 1 - (ageDiff / 5)); // Normalize
  
  // TOI similarity
  const toiDiff = Math.abs(player1.toi_per_game - player2.toi_per_game);
  const toiSimilarity = Math.max(0, 1 - (toiDiff / 10)); // Normalize
  
  // Weighted average (PPG is most important)
  const similarity = 
    (ppgSimilarity * 0.5) +
    (gpgSimilarity * 0.25) +
    (ageSimilarity * 0.15) +
    (toiSimilarity * 0.1);
  
  return similarity;
}

/**
 * Predict contract using simple regression model
 * This is a simplified linear model - could be enhanced with actual ML
 */
function predictUsingRegression(
  player: PlayerProfile,
  config: any
): ContractPrediction {
  const ppg = player.points / player.games_played;
  const gpg = player.goals / player.games_played;
  
  // Simple regression formula (coefficients are approximate)
  // AAV = base + (ppg * coefficient) + (age factor) + (toi factor)
  let predictedAAV = 1.5; // Base salary
  
  // Points per game is the biggest factor
  predictedAAV += ppg * 0.12; // ~$120k per point per game
  
  // Goals are valued higher
  predictedAAV += gpg * 0.08; // Additional $80k per goal per game
  
  // TOI shows trust from coaching staff
  predictedAAV += (player.toi_per_game / 20) * 1.5;
  
  // Age factor - prime years get more
  if (player.age >= 24 && player.age <= 27) {
    predictedAAV *= 1.1; // 10% bonus for prime years
  } else if (player.age > 30) {
    predictedAAV *= 0.9; // 10% reduction for older players
  }
  
  // Position adjustment
  if (player.position === 'D') {
    predictedAAV *= 0.95; // Defensemen typically paid slightly less for same points
  }
  
  // Predict term based on age
  const predictedTerm = adjustTermForAge(6, player.age, config.contractLengthFactors);
  
  const explanation = `Based on ${player.name}'s production of ${ppg.toFixed(2)} points per game ` +
    `and ${player.toi_per_game.toFixed(1)} minutes of ice time, ` +
    `a regression model estimates a ${predictedTerm}-year contract at $${predictedAAV.toFixed(2)}M AAV. ` +
    `This accounts for age (${player.age}) and position (${player.position}).`;
  
  return {
    predicted_aav: Math.round(predictedAAV * 100) / 100,
    predicted_term: predictedTerm,
    confidence_level: 'Medium',
    comparable_players: [],
    prediction_method: 'Statistical regression model',
    explanation
  };
}

/**
 * Adjust contract term based on player age
 * Younger players get longer contracts
 */
function adjustTermForAge(baseTerm: number, age: number, factors: any): number {
  if (age <= 25) return Math.min(8, factors['23-25'] || 8);
  if (age <= 28) return factors['26-28'] || 7;
  if (age <= 31) return factors['29-31'] || 5;
  if (age <= 34) return factors['32-34'] || 3;
  return factors['35+'] || 1;
}

/**
 * Determine confidence level based on comparable quality
 */
function determineConfidence(comparables: ComparablePlayer[]): 'Low' | 'Medium' | 'High' {
  if (comparables.length === 0) return 'Low';
  if (comparables.length < 3) return 'Medium';
  
  // Check average similarity score
  const avgSimilarity = comparables.reduce((sum, c) => sum + c.similarity_score, 0) / comparables.length;
  
  if (avgSimilarity > 0.85) return 'High';
  if (avgSimilarity > 0.75) return 'Medium';
  return 'Low';
}

/**
 * Generate human-readable explanation for comparables method
 */
function generateComparablesExplanation(
  player: PlayerProfile,
  comparables: ComparablePlayer[],
  predictedAAV: number,
  predictedTerm: number
): string {
  const ppg = (player.points / player.games_played).toFixed(2);
  
  let explanation = `Based on ${comparables.length} comparable players with similar age, position, and production, `;
  explanation += `${player.name} (${ppg} PPG, age ${player.age}) is projected to sign a `;
  explanation += `${predictedTerm}-year contract worth $${predictedAAV.toFixed(2)}M AAV. `;
  
  if (comparables.length > 0) {
    const topComp = comparables[0];
    explanation += `Most similar: ${topComp.name} (${topComp.points_per_game.toFixed(2)} PPG, $${topComp.cap_hit}M AAV).`;
  }
  
  return explanation;
}
