/**
 * NHL Contract Value Tracker - Frontend Application
 * Clean, modern UI built with vanilla JavaScript and Tailwind CSS
 */

// Global state
const state = {
  currentView: 'home',
  players: [],
  teams: [],
  selectedPlayer: null,
  filters: {
    team: '',
    position: '',
    valueLabel: '',
    search: ''
  }
};

// API base URL
const API_BASE = '/api';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
});

async function initializeApp() {
  try {
    // Load teams for filters
    await loadTeams();
    
    // Render initial view
    renderApp();
    
    // Load players data
    await loadPlayers();
  } catch (error) {
    console.error('Error initializing app:', error);
    showError('Failed to initialize application. Please refresh the page.');
  }
}

// ==================== Data Loading Functions ====================

async function loadTeams() {
  try {
    const response = await axios.get(`${API_BASE}/teams`);
    if (response.data.success) {
      state.teams = response.data.data;
    }
  } catch (error) {
    console.error('Error loading teams:', error);
  }
}

async function loadPlayers() {
  try {
    const params = new URLSearchParams();
    if (state.filters.team) params.append('team_id', state.filters.team);
    if (state.filters.position) params.append('position', state.filters.position);
    if (state.filters.search) params.append('search', state.filters.search);
    
    const response = await axios.get(`${API_BASE}/players?${params}`);
    if (response.data.success) {
      state.players = response.data.data;
      
      // Calculate value assessments for players
      await calculateAllValueAssessments();
      
      renderPlayersList();
    }
  } catch (error) {
    console.error('Error loading players:', error);
    showError('Failed to load players');
  }
}

async function calculateAllValueAssessments() {
  // Calculate value for each player (using their latest season)
  const promises = state.players.map(async (player) => {
    try {
      const response = await axios.post(`${API_BASE}/calculate-value`, {
        player_id: player.id,
        season: '2023-24'
      });
      
      if (response.data.success) {
        player.assessment = response.data.data.assessment;
        player.explanation = response.data.data.explanation;
      }
    } catch (error) {
      console.error(`Error calculating value for player ${player.id}:`, error);
    }
  });
  
  await Promise.all(promises);
}

async function loadPlayerDetails(playerId) {
  try {
    const response = await axios.get(`${API_BASE}/players/${playerId}`);
    if (response.data.success) {
      state.selectedPlayer = response.data.data;
      
      // Calculate latest value assessment if not exists
      if (!state.selectedPlayer.assessment && state.selectedPlayer.stats.length > 0) {
        const latestSeason = state.selectedPlayer.stats[0].season;
        const valueResponse = await axios.post(`${API_BASE}/calculate-value`, {
          player_id: playerId,
          season: latestSeason
        });
        
        if (valueResponse.data.success) {
          state.selectedPlayer.assessment = valueResponse.data.data.assessment;
          state.selectedPlayer.explanation = valueResponse.data.data.explanation;
          state.selectedPlayer.breakdown = valueResponse.data.data.breakdown;
        }
      }
      
      // Generate contract prediction if not exists
      if (!state.selectedPlayer.prediction) {
        const predictionResponse = await axios.post(`${API_BASE}/predict-contract`, {
          player_id: playerId,
          use_comparables: true
        });
        
        if (predictionResponse.data.success) {
          state.selectedPlayer.prediction = predictionResponse.data.data;
        }
      }
      
      renderPlayerDetail();
    }
  } catch (error) {
    console.error('Error loading player details:', error);
    showError('Failed to load player details');
  }
}

// ==================== Rendering Functions ====================

function renderApp() {
  const app = document.getElementById('app');
  
  app.innerHTML = `
    <!-- Navigation Header -->
    <nav class="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center">
            <i class="fas fa-hockey-puck text-3xl mr-3"></i>
            <h1 class="text-2xl font-bold">NHL Contract Value Tracker</h1>
          </div>
          <div class="flex space-x-4">
            <button onclick="showView('home')" class="px-4 py-2 rounded hover:bg-blue-700 transition">
              <i class="fas fa-home mr-2"></i>Home
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div id="content">
        <!-- Content will be rendered here -->
      </div>
    </div>

    <!-- Toast notifications -->
    <div id="toast" class="fixed bottom-4 right-4 z-50"></div>
  `;
  
  showView('home');
}

function showView(view) {
  state.currentView = view;
  
  switch (view) {
    case 'home':
      renderHomeView();
      break;
    case 'player':
      renderPlayerDetail();
      break;
    default:
      renderHomeView();
  }
}

function renderHomeView() {
  const content = document.getElementById('content');
  
  content.innerHTML = `
    <!-- Hero Section -->
    <div class="bg-white rounded-lg shadow-md p-8 mb-8">
      <h2 class="text-3xl font-bold text-gray-800 mb-4">
        Track NHL Player Contracts & Performance
      </h2>
      <p class="text-gray-600 text-lg mb-6">
        Analyze whether players are undervalued, overvalued, or fairly valued based on their performance versus salary.
        Get predictions for future contracts using advanced comparables and statistical modeling.
      </p>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-green-50 p-6 rounded-lg border-l-4 border-green-500">
          <div class="flex items-center mb-2">
            <i class="fas fa-arrow-down text-green-500 text-2xl mr-3"></i>
            <h3 class="text-xl font-semibold text-gray-800">Undervalued</h3>
          </div>
          <p class="text-gray-600">Players delivering exceptional value relative to their cap hit</p>
        </div>
        
        <div class="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-500">
          <div class="flex items-center mb-2">
            <i class="fas fa-equals text-blue-500 text-2xl mr-3"></i>
            <h3 class="text-xl font-semibold text-gray-800">Fair Value</h3>
          </div>
          <p class="text-gray-600">Players performing as expected for their contract</p>
        </div>
        
        <div class="bg-red-50 p-6 rounded-lg border-l-4 border-red-500">
          <div class="flex items-center mb-2">
            <i class="fas fa-arrow-up text-red-500 text-2xl mr-3"></i>
            <h3 class="text-xl font-semibold text-gray-800">Overvalued</h3>
          </div>
          <p class="text-gray-600">Players whose production doesn't match their cap hit</p>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow-md p-6 mb-8">
      <h3 class="text-xl font-bold text-gray-800 mb-4">
        <i class="fas fa-filter mr-2"></i>Filter Players
      </h3>
      
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <input 
            type="text" 
            id="searchInput"
            placeholder="Player name..."
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            onkeyup="handleSearchChange(event)"
          >
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Team</label>
          <select 
            id="teamFilter"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            onchange="handleFilterChange('team', this.value)"
          >
            <option value="">All Teams</option>
            ${state.teams.map(team => `
              <option value="${team.id}">${team.name}</option>
            `).join('')}
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Position</label>
          <select 
            id="positionFilter"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            onchange="handleFilterChange('position', this.value)"
          >
            <option value="">All Positions</option>
            <option value="C">Center (C)</option>
            <option value="LW">Left Wing (LW)</option>
            <option value="RW">Right Wing (RW)</option>
            <option value="D">Defense (D)</option>
            <option value="G">Goalie (G)</option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Value</label>
          <select 
            id="valueFilter"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            onchange="handleFilterChange('valueLabel', this.value)"
          >
            <option value="">All</option>
            <option value="Undervalued">Undervalued</option>
            <option value="Fair Value">Fair Value</option>
            <option value="Overvalued">Overvalued</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Players List -->
    <div id="playersList" class="bg-white rounded-lg shadow-md">
      <div class="p-6">
        <h3 class="text-xl font-bold text-gray-800 mb-4">
          <i class="fas fa-users mr-2"></i>Players
        </h3>
        <div class="text-center py-8">
          <i class="fas fa-spinner fa-spin text-4xl text-blue-500"></i>
          <p class="mt-4 text-gray-600">Loading players...</p>
        </div>
      </div>
    </div>
  `;
}

function renderPlayersList() {
  const playersList = document.getElementById('playersList');
  
  // Apply filters
  let filteredPlayers = state.players.filter(player => {
    if (state.filters.team && player.team_id != state.filters.team) return false;
    if (state.filters.position && player.position !== state.filters.position) return false;
    if (state.filters.valueLabel && player.assessment?.value_label !== state.filters.valueLabel) return false;
    return true;
  });
  
  if (filteredPlayers.length === 0) {
    playersList.innerHTML = `
      <div class="p-6">
        <h3 class="text-xl font-bold text-gray-800 mb-4">
          <i class="fas fa-users mr-2"></i>Players
        </h3>
        <div class="text-center py-8">
          <i class="fas fa-search text-4xl text-gray-400"></i>
          <p class="mt-4 text-gray-600">No players found matching your filters.</p>
        </div>
      </div>
    `;
    return;
  }
  
  // Sort by value score (best value first)
  filteredPlayers.sort((a, b) => {
    const scoreA = a.assessment?.value_score || 0;
    const scoreB = b.assessment?.value_score || 0;
    return scoreB - scoreA;
  });
  
  playersList.innerHTML = `
    <div class="p-6">
      <h3 class="text-xl font-bold text-gray-800 mb-4">
        <i class="fas fa-users mr-2"></i>Players (${filteredPlayers.length})
      </h3>
      
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Player</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Team</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Age</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cap Hit</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            ${filteredPlayers.map(player => {
              const valueBadge = getValueBadge(player.assessment?.value_label);
              const capHit = player.cap_hit ? `$${player.cap_hit.toFixed(2)}M` : 'N/A';
              const valueScore = player.assessment?.value_score?.toFixed(1) || 'N/A';
              
              return `
                <tr class="hover:bg-gray-50 cursor-pointer" onclick="viewPlayer(${player.id})">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="font-medium text-gray-900">${player.name}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="text-sm text-gray-600">${player.team_abbr || 'N/A'}</span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-2 py-1 text-xs font-semibold rounded-full bg-gray-200 text-gray-800">
                      ${player.position}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    ${player.age}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${capHit}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    ${valueBadge}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="font-semibold text-gray-900">${valueScore}</span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm">
                    <button class="text-blue-600 hover:text-blue-800 font-medium">
                      View Details <i class="fas fa-arrow-right ml-1"></i>
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderPlayerDetail() {
  const content = document.getElementById('content');
  
  if (!state.selectedPlayer) {
    content.innerHTML = '<div class="text-center py-8"><i class="fas fa-spinner fa-spin text-4xl text-blue-500"></i></div>';
    return;
  }
  
  const player = state.selectedPlayer.player;
  const contract = state.selectedPlayer.contract;
  const stats = state.selectedPlayer.stats;
  const assessment = state.selectedPlayer.assessment;
  const prediction = state.selectedPlayer.prediction;
  
  const latestStats = stats.length > 0 ? stats[0] : null;
  const valueBadge = getValueBadge(assessment?.value_label);
  
  content.innerHTML = `
    <!-- Back Button -->
    <button 
      onclick="showView('home')" 
      class="mb-6 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
    >
      <i class="fas fa-arrow-left mr-2"></i>Back to Players
    </button>

    <!-- Player Header -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg shadow-lg p-8 mb-8">
      <div class="flex items-start justify-between">
        <div>
          <h1 class="text-4xl font-bold mb-2">${player.name}</h1>
          <div class="flex items-center space-x-4 text-lg">
            <span><i class="fas fa-shirt mr-2"></i>${player.team_name}</span>
            <span><i class="fas fa-user mr-2"></i>${player.position}</span>
            <span><i class="fas fa-birthday-cake mr-2"></i>Age ${player.age}</span>
            <span><i class="fas fa-hands mr-2"></i>${player.handedness || 'N/A'}</span>
          </div>
        </div>
        <div class="text-right">
          <div class="text-sm uppercase tracking-wide opacity-75 mb-1">Cap Hit</div>
          <div class="text-3xl font-bold">$${contract?.cap_hit?.toFixed(2) || 'N/A'}M</div>
          <div class="text-sm opacity-75">${contract?.start_year || ''} - ${contract?.end_year || ''}</div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
      <!-- Value Assessment Card -->
      <div class="bg-white rounded-lg shadow-md p-6">
        <h3 class="text-lg font-bold text-gray-800 mb-4">
          <i class="fas fa-chart-line mr-2"></i>Value Assessment
        </h3>
        
        <div class="text-center mb-4">
          ${valueBadge}
          <div class="mt-3 text-4xl font-bold text-gray-800">
            ${assessment?.value_score?.toFixed(1) || 'N/A'}
            <span class="text-lg text-gray-500">/100</span>
          </div>
        </div>
        
        ${assessment ? `
          <div class="space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-600">Cost per Point:</span>
              <span class="font-semibold">$${assessment.cost_per_point.toFixed(2)}M</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Cost per Goal:</span>
              <span class="font-semibold">$${assessment.cost_per_goal.toFixed(2)}M</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Cost per 60:</span>
              <span class="font-semibold">$${assessment.cost_per_60.toFixed(3)}M</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Percentile Rank:</span>
              <span class="font-semibold">${assessment.percentile_rank}%</span>
            </div>
          </div>
        ` : '<p class="text-gray-500 text-sm">No assessment data available</p>'}
      </div>

      <!-- Latest Season Stats -->
      <div class="bg-white rounded-lg shadow-md p-6">
        <h3 class="text-lg font-bold text-gray-800 mb-4">
          <i class="fas fa-hockey-puck mr-2"></i>2023-24 Season
        </h3>
        
        ${latestStats ? `
          <div class="grid grid-cols-2 gap-4">
            <div class="text-center p-3 bg-blue-50 rounded">
              <div class="text-2xl font-bold text-blue-600">${latestStats.games_played}</div>
              <div class="text-xs text-gray-600">GP</div>
            </div>
            <div class="text-center p-3 bg-green-50 rounded">
              <div class="text-2xl font-bold text-green-600">${latestStats.points}</div>
              <div class="text-xs text-gray-600">Points</div>
            </div>
            <div class="text-center p-3 bg-yellow-50 rounded">
              <div class="text-2xl font-bold text-yellow-600">${latestStats.goals}</div>
              <div class="text-xs text-gray-600">Goals</div>
            </div>
            <div class="text-center p-3 bg-purple-50 rounded">
              <div class="text-2xl font-bold text-purple-600">${latestStats.assists}</div>
              <div class="text-xs text-gray-600">Assists</div>
            </div>
          </div>
          
          <div class="mt-4 pt-4 border-t space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-600">+/-:</span>
              <span class="font-semibold ${latestStats.plus_minus >= 0 ? 'text-green-600' : 'text-red-600'}">
                ${latestStats.plus_minus > 0 ? '+' : ''}${latestStats.plus_minus}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">TOI/Game:</span>
              <span class="font-semibold">${latestStats.toi_per_game.toFixed(1)} min</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Shooting %:</span>
              <span class="font-semibold">${latestStats.shooting_percentage.toFixed(1)}%</span>
            </div>
          </div>
        ` : '<p class="text-gray-500 text-sm">No stats available</p>'}
      </div>

      <!-- Contract Prediction -->
      <div class="bg-white rounded-lg shadow-md p-6">
        <h3 class="text-lg font-bold text-gray-800 mb-4">
          <i class="fas fa-crystal-ball mr-2"></i>Next Contract Prediction
        </h3>
        
        ${prediction ? `
          <div class="text-center mb-4">
            <div class="text-3xl font-bold text-blue-600">
              $${prediction.predicted_aav.toFixed(2)}M
            </div>
            <div class="text-gray-600">x ${prediction.predicted_term} years</div>
            <div class="mt-2">
              <span class="px-3 py-1 text-xs font-semibold rounded-full ${
                prediction.confidence_level === 'High' ? 'bg-green-100 text-green-800' :
                prediction.confidence_level === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }">
                ${prediction.confidence_level} Confidence
              </span>
            </div>
          </div>
          
          <div class="text-sm text-gray-600 mb-4">
            <strong>Method:</strong> ${prediction.prediction_method}
          </div>
          
          ${prediction.comparable_players && prediction.comparable_players.length > 0 ? `
            <div class="text-xs">
              <strong class="text-gray-700">Top Comparables:</strong>
              <ul class="mt-2 space-y-1">
                ${prediction.comparable_players.slice(0, 3).map(comp => `
                  <li class="text-gray-600">
                    ${comp.name} (${comp.similarity_score}% similar) - $${comp.aav}M
                  </li>
                `).join('')}
              </ul>
            </div>
          ` : ''}
        ` : `
          <div class="text-center py-4">
            <button 
              onclick="generatePrediction(${player.id})"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Generate Prediction
            </button>
          </div>
        `}
      </div>
    </div>

    <!-- Value Explanation -->
    ${state.selectedPlayer.explanation ? `
      <div class="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-6 mb-8">
        <h3 class="text-lg font-bold text-gray-800 mb-2">
          <i class="fas fa-info-circle mr-2"></i>Value Analysis
        </h3>
        <p class="text-gray-700">${state.selectedPlayer.explanation}</p>
      </div>
    ` : ''}

    <!-- Season Stats Table -->
    <div class="bg-white rounded-lg shadow-md p-6 mb-8">
      <h3 class="text-lg font-bold text-gray-800 mb-4">
        <i class="fas fa-table mr-2"></i>Season by Season Stats
      </h3>
      
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Season</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">GP</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">G</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">A</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PTS</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">+/-</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PPG</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">TOI</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cap Hit</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            ${stats.map(season => {
              const ppg = (season.points / season.games_played).toFixed(2);
              return `
                <tr class="hover:bg-gray-50">
                  <td class="px-4 py-3 text-sm font-medium text-gray-900">${season.season}</td>
                  <td class="px-4 py-3 text-sm text-gray-600">${season.games_played}</td>
                  <td class="px-4 py-3 text-sm text-gray-600">${season.goals}</td>
                  <td class="px-4 py-3 text-sm text-gray-600">${season.assists}</td>
                  <td class="px-4 py-3 text-sm font-semibold text-gray-900">${season.points}</td>
                  <td class="px-4 py-3 text-sm ${season.plus_minus >= 0 ? 'text-green-600' : 'text-red-600'}">
                    ${season.plus_minus > 0 ? '+' : ''}${season.plus_minus}
                  </td>
                  <td class="px-4 py-3 text-sm text-gray-600">${ppg}</td>
                  <td class="px-4 py-3 text-sm text-gray-600">${season.toi_per_game.toFixed(1)}</td>
                  <td class="px-4 py-3 text-sm font-medium text-gray-900">$${contract?.cap_hit?.toFixed(2) || 'N/A'}M</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Performance Chart -->
    <div class="bg-white rounded-lg shadow-md p-6">
      <h3 class="text-lg font-bold text-gray-800 mb-4">
        <i class="fas fa-chart-area mr-2"></i>Performance Trend
      </h3>
      <canvas id="performanceChart" height="80"></canvas>
    </div>
  `;
  
  // Render chart after DOM is ready
  setTimeout(() => renderPerformanceChart(stats, contract), 100);
}

function renderPerformanceChart(stats, contract) {
  const ctx = document.getElementById('performanceChart');
  if (!ctx) return;
  
  // Sort stats by season (oldest first for chart)
  const sortedStats = [...stats].reverse();
  
  const seasons = sortedStats.map(s => s.season);
  const points = sortedStats.map(s => s.points);
  const goals = sortedStats.map(s => s.goals);
  const assists = sortedStats.map(s => s.assists);
  const capHit = sortedStats.map(() => contract?.cap_hit || 0);
  
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: seasons,
      datasets: [
        {
          label: 'Points',
          data: points,
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true
        },
        {
          label: 'Goals',
          data: goals,
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          tension: 0.4
        },
        {
          label: 'Assists',
          data: assists,
          borderColor: 'rgb(168, 85, 247)',
          backgroundColor: 'rgba(168, 85, 247, 0.1)',
          tension: 0.4
        },
        {
          label: 'Cap Hit ($M)',
          data: capHit,
          borderColor: 'rgb(239, 68, 68)',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.4,
          borderDash: [5, 5],
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          position: 'top',
        },
        title: {
          display: false
        }
      },
      scales: {
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          title: {
            display: true,
            text: 'Production'
          }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          title: {
            display: true,
            text: 'Cap Hit ($M)'
          },
          grid: {
            drawOnChartArea: false,
          },
        }
      }
    }
  });
}

// ==================== Helper Functions ====================

function getValueBadge(label) {
  switch (label) {
    case 'Undervalued':
      return '<span class="px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800"><i class="fas fa-arrow-down mr-1"></i>Undervalued</span>';
    case 'Fair Value':
      return '<span class="px-3 py-1 text-sm font-semibold rounded-full bg-blue-100 text-blue-800"><i class="fas fa-equals mr-1"></i>Fair Value</span>';
    case 'Overvalued':
      return '<span class="px-3 py-1 text-sm font-semibold rounded-full bg-red-100 text-red-800"><i class="fas fa-arrow-up mr-1"></i>Overvalued</span>';
    default:
      return '<span class="px-3 py-1 text-sm font-semibold rounded-full bg-gray-100 text-gray-800">N/A</span>';
  }
}

function showError(message) {
  const toast = document.getElementById('toast');
  toast.innerHTML = `
    <div class="bg-red-500 text-white px-6 py-4 rounded-lg shadow-lg">
      <i class="fas fa-exclamation-circle mr-2"></i>${message}
    </div>
  `;
  setTimeout(() => { toast.innerHTML = ''; }, 5000);
}

function showSuccess(message) {
  const toast = document.getElementById('toast');
  toast.innerHTML = `
    <div class="bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg">
      <i class="fas fa-check-circle mr-2"></i>${message}
    </div>
  `;
  setTimeout(() => { toast.innerHTML = ''; }, 3000);
}

// ==================== Event Handlers ====================

function handleFilterChange(filterType, value) {
  state.filters[filterType] = value;
  renderPlayersList();
}

let searchTimeout;
function handleSearchChange(event) {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    state.filters.search = event.target.value;
    loadPlayers();
  }, 500);
}

function viewPlayer(playerId) {
  state.currentView = 'player';
  loadPlayerDetails(playerId);
}

async function generatePrediction(playerId) {
  try {
    showSuccess('Generating contract prediction...');
    await loadPlayerDetails(playerId);
  } catch (error) {
    showError('Failed to generate prediction');
  }
}

// Make functions globally available
window.showView = showView;
window.handleFilterChange = handleFilterChange;
window.handleSearchChange = handleSearchChange;
window.viewPlayer = viewPlayer;
window.generatePrediction = generatePrediction;
