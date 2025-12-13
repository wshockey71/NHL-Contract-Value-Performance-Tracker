-- NHL Contract Value Tracker - Seed Data
-- Real NHL teams and sample player data for testing

-- Insert NHL Teams
INSERT INTO teams (name, abbreviation, conference, division, city) VALUES
  ('Toronto Maple Leafs', 'TOR', 'Eastern', 'Atlantic', 'Toronto'),
  ('Montreal Canadiens', 'MTL', 'Eastern', 'Atlantic', 'Montreal'),
  ('Boston Bruins', 'BOS', 'Eastern', 'Atlantic', 'Boston'),
  ('Tampa Bay Lightning', 'TBL', 'Eastern', 'Atlantic', 'Tampa Bay'),
  ('Florida Panthers', 'FLA', 'Eastern', 'Atlantic', 'Sunrise'),
  ('New York Rangers', 'NYR', 'Eastern', 'Metropolitan', 'New York'),
  ('Pittsburgh Penguins', 'PIT', 'Eastern', 'Metropolitan', 'Pittsburgh'),
  ('Washington Capitals', 'WSH', 'Eastern', 'Metropolitan', 'Washington'),
  ('Carolina Hurricanes', 'CAR', 'Eastern', 'Metropolitan', 'Raleigh'),
  ('New Jersey Devils', 'NJD', 'Eastern', 'Metropolitan', 'Newark'),
  ('Colorado Avalanche', 'COL', 'Western', 'Central', 'Denver'),
  ('Dallas Stars', 'DAL', 'Western', 'Central', 'Dallas'),
  ('Minnesota Wild', 'MIN', 'Western', 'Central', 'St. Paul'),
  ('Winnipeg Jets', 'WPG', 'Western', 'Central', 'Winnipeg'),
  ('Nashville Predators', 'NSH', 'Western', 'Central', 'Nashville'),
  ('Edmonton Oilers', 'EDM', 'Western', 'Pacific', 'Edmonton'),
  ('Vegas Golden Knights', 'VGK', 'Western', 'Pacific', 'Las Vegas'),
  ('Los Angeles Kings', 'LAK', 'Western', 'Pacific', 'Los Angeles'),
  ('Vancouver Canucks', 'VAN', 'Western', 'Pacific', 'Vancouver'),
  ('Seattle Kraken', 'SEA', 'Western', 'Pacific', 'Seattle');

-- Insert Players (mix of stars, solid players, and overpaid/underpaid examples)
INSERT INTO players (name, position, team_id, age, handedness, height_inches, weight_lbs, birth_date, nationality, draft_year, draft_round, draft_overall) VALUES
  -- Toronto Maple Leafs
  ('Auston Matthews', 'C', 1, 27, 'L', 75, 220, '1997-09-17', 'USA', 2016, 1, 1),
  ('Mitch Marner', 'RW', 1, 27, 'R', 72, 180, '1997-05-05', 'Canada', 2015, 1, 4),
  ('William Nylander', 'RW', 1, 28, 'R', 72, 196, '1996-05-01', 'Sweden', 2014, 1, 8),
  ('John Tavares', 'C', 1, 33, 'L', 73, 215, '1990-09-20', 'Canada', 2009, 1, 1),
  ('Morgan Rielly', 'D', 1, 30, 'L', 73, 220, '1994-03-09', 'Canada', 2012, 1, 5),
  
  -- Edmonton Oilers
  ('Connor McDavid', 'C', 16, 27, 'L', 73, 193, '1997-01-13', 'Canada', 2015, 1, 1),
  ('Leon Draisaitl', 'C', 16, 29, 'L', 74, 210, '1995-10-27', 'Germany', 2014, 1, 3),
  ('Evan Bouchard', 'D', 16, 24, 'R', 74, 195, '1999-10-20', 'Canada', 2018, 1, 10),
  
  -- Colorado Avalanche
  ('Nathan MacKinnon', 'C', 11, 29, 'R', 72, 200, '1995-09-01', 'Canada', 2013, 1, 1),
  ('Cale Makar', 'D', 11, 26, 'R', 72, 187, '1998-10-30', 'Canada', 2017, 1, 4),
  ('Mikko Rantanen', 'RW', 11, 28, 'L', 76, 215, '1996-10-29', 'Finland', 2015, 1, 10),
  
  -- Tampa Bay Lightning
  ('Nikita Kucherov', 'RW', 4, 31, 'L', 71, 183, '1993-06-17', 'Russia', 2011, 2, 58),
  ('Victor Hedman', 'D', 4, 33, 'L', 78, 241, '1990-12-18', 'Sweden', 2009, 1, 2),
  ('Brayden Point', 'C', 4, 28, 'R', 70, 166, '1996-03-13', 'Canada', 2014, 3, 79),
  
  -- Florida Panthers
  ('Aleksander Barkov', 'C', 5, 29, 'L', 75, 215, '1995-09-02', 'Finland', 2013, 1, 2),
  ('Matthew Tkachuk', 'LW', 5, 26, 'L', 74, 202, '1997-12-11', 'USA', 2016, 1, 6),
  
  -- Dallas Stars
  ('Jason Robertson', 'LW', 12, 25, 'L', 74, 201, '1999-07-22', 'USA', 2017, 2, 39),
  ('Roope Hintz', 'C', 12, 27, 'L', 75, 220, '1996-11-17', 'Finland', 2015, 2, 49),
  
  -- Carolina Hurricanes
  ('Sebastian Aho', 'C', 9, 27, 'L', 72, 176, '1997-07-26', 'Finland', 2015, 2, 35),
  ('Andrei Svechnikov', 'RW', 9, 24, 'L', 74, 195, '2000-03-26', 'Russia', 2018, 1, 2),
  
  -- New York Rangers
  ('Artemi Panarin', 'LW', 6, 33, 'R', 71, 170, '1991-10-30', 'Russia', NULL, NULL, NULL),
  ('Adam Fox', 'D', 6, 26, 'R', 71, 181, '1998-02-17', 'USA', 2016, 3, 66),
  
  -- Vancouver Canucks
  ('Elias Pettersson', 'C', 19, 26, 'L', 74, 176, '1998-11-12', 'Sweden', 2017, 1, 5),
  ('Quinn Hughes', 'D', 19, 25, 'L', 70, 180, '1999-10-14', 'USA', 2018, 1, 7),
  
  -- Vegas Golden Knights
  ('Jack Eichel', 'C', 17, 28, 'R', 74, 213, '1996-10-28', 'USA', 2015, 1, 2),
  ('Mark Stone', 'RW', 17, 32, 'R', 76, 219, '1992-05-13', 'Canada', 2010, 6, 178);

-- Insert Contracts (realistic AAVs based on actual NHL contracts)
INSERT INTO contracts (player_id, team_id, start_year, end_year, cap_hit, total_value, signing_date, signing_age, contract_type, clauses, signing_status) VALUES
  -- Toronto Maple Leafs
  (1, 1, 2024, 2028, 13.25, 53.0, '2024-08-01', 26, 'Extension', 'Full NMC', 'Active'),
  (2, 1, 2019, 2025, 10.903, 65.418, '2019-06-14', 22, 'RFA', 'Full NMC from 2024', 'Active'),
  (3, 1, 2024, 2032, 11.5, 92.0, '2024-01-11', 27, 'Extension', 'Full NMC', 'Active'),
  (4, 1, 2018, 2025, 11.0, 77.0, '2018-07-01', 27, 'UFA', 'Full NMC', 'Active'),
  (5, 1, 2022, 2030, 7.5, 60.0, '2022-10-25', 28, 'Extension', '10-team NTC', 'Active'),
  
  -- Edmonton Oilers
  (6, 16, 2018, 2026, 12.5, 100.0, '2017-07-05', 20, 'Extension', 'Full NMC', 'Active'),
  (7, 16, 2017, 2025, 8.5, 68.0, '2017-08-16', 21, 'Extension', 'Full NMC', 'Active'),
  (8, 16, 2022, 2025, 3.9, 11.7, '2021-10-04', 21, 'Entry Level', 'None', 'Active'),
  
  -- Colorado Avalanche
  (9, 11, 2023, 2031, 12.6, 100.8, '2022-08-31', 26, 'Extension', 'Full NMC', 'Active'),
  (10, 11, 2023, 2029, 9.0, 54.0, '2022-08-26', 23, 'Extension', 'None', 'Active'),
  (11, 11, 2020, 2025, 9.25, 55.5, '2019-07-03', 22, 'Extension', 'Modified NTC', 'Active'),
  
  -- Tampa Bay Lightning
  (12, 4, 2019, 2027, 9.5, 76.0, '2018-07-03', 25, 'Extension', 'Full NMC', 'Active'),
  (13, 4, 2018, 2026, 7.875, 63.0, '2016-07-20', 25, 'Extension', 'Full NMC', 'Active'),
  (14, 4, 2022, 2030, 9.5, 76.0, '2021-10-25', 25, 'Extension', '16-team NTC', 'Active'),
  
  -- Florida Panthers
  (15, 5, 2021, 2029, 10.0, 80.0, '2021-10-02', 25, 'Extension', 'Full NMC', 'Active'),
  (16, 5, 2022, 2030, 9.5, 76.0, '2022-07-14', 24, 'UFA', 'Full NMC', 'Active'),
  
  -- Dallas Stars
  (17, 12, 2023, 2031, 7.75, 62.0, '2023-10-09', 24, 'Extension', 'None', 'Active'),
  (18, 12, 2024, 2032, 8.45, 67.6, '2023-07-03', 26, 'Extension', 'Full NMC', 'Active'),
  
  -- Carolina Hurricanes
  (19, 9, 2022, 2027, 9.75, 48.75, '2021-08-20', 23, 'Extension', 'Full NMC', 'Active'),
  (20, 9, 2019, 2027, 7.75, 62.0, '2019-03-29', 18, 'Entry Level', 'None', 'Active'),
  
  -- New York Rangers
  (21, 6, 2019, 2026, 11.642, 81.5, '2019-07-01', 27, 'UFA', 'Full NMC', 'Active'),
  (22, 6, 2021, 2028, 9.5, 66.5, '2021-10-25', 23, 'Extension', 'None', 'Active'),
  
  -- Vancouver Canucks
  (23, 19, 2024, 2032, 11.6, 92.8, '2024-03-02', 25, 'Extension', 'Full NMC', 'Active'),
  (24, 19, 2021, 2027, 7.85, 47.1, '2021-10-03', 21, 'Extension', 'None', 'Active'),
  
  -- Vegas Golden Knights
  (25, 17, 2022, 2026, 10.0, 40.0, '2022-06-16', 25, 'Standard', 'Full NMC', 'Active'),
  (26, 17, 2021, 2027, 9.5, 57.0, '2020-10-07', 28, 'Extension', 'Full NMC', 'Active');

-- Insert Season Stats (2023-24 season data)
INSERT INTO season_stats (player_id, season, games_played, goals, assists, points, plus_minus, penalty_minutes, powerplay_goals, powerplay_points, shots, shooting_percentage, toi_per_game, hits, blocks) VALUES
  -- Auston Matthews - MVP season
  (1, '2023-24', 81, 69, 38, 107, 22, 32, 21, 44, 345, 20.0, 21.5, 98, 42),
  (1, '2022-23', 78, 40, 46, 86, 3, 38, 16, 35, 348, 11.5, 21.2, 112, 38),
  (1, '2021-22', 73, 60, 46, 106, 16, 30, 17, 38, 348, 17.2, 21.4, 85, 35),
  
  -- Connor McDavid
  (6, '2023-24', 76, 32, 100, 132, 15, 28, 7, 41, 289, 11.1, 22.1, 34, 28),
  (6, '2022-23', 82, 64, 89, 153, 26, 36, 21, 65, 408, 15.7, 22.3, 42, 31),
  (6, '2021-22', 80, 44, 79, 123, 16, 26, 15, 52, 359, 12.3, 22.4, 38, 29),
  
  -- Nathan MacKinnon
  (9, '2023-24', 82, 51, 89, 140, 36, 38, 16, 55, 405, 12.6, 21.8, 67, 52),
  (9, '2022-23', 71, 42, 69, 111, 40, 44, 11, 38, 311, 13.5, 21.5, 58, 45),
  
  -- Mitch Marner
  (2, '2023-24', 69, 26, 59, 85, 6, 20, 8, 28, 221, 11.8, 20.3, 52, 34),
  (2, '2022-23', 80, 29, 70, 99, -3, 28, 11, 34, 257, 11.3, 20.8, 64, 42),
  
  -- William Nylander
  (3, '2023-24', 80, 40, 58, 98, 19, 24, 12, 32, 298, 13.4, 19.8, 38, 28),
  (3, '2022-23', 82, 40, 47, 87, 9, 34, 13, 29, 304, 13.2, 18.9, 46, 31),
  
  -- John Tavares (aging, declining production)
  (4, '2023-24', 80, 29, 36, 65, -10, 30, 13, 25, 229, 12.7, 18.2, 78, 52),
  (4, '2022-23', 82, 36, 44, 80, 3, 26, 14, 30, 285, 12.6, 19.1, 92, 58),
  
  -- Leon Draisaitl
  (7, '2023-24', 81, 41, 65, 106, 14, 56, 13, 42, 297, 13.8, 21.4, 45, 38),
  (7, '2022-23', 80, 52, 76, 128, 19, 50, 22, 56, 339, 15.3, 21.8, 52, 42),
  
  -- Cale Makar (elite defenseman)
  (10, '2023-24', 77, 21, 69, 90, 22, 34, 6, 32, 238, 8.8, 25.2, 48, 118),
  (10, '2022-23', 60, 13, 49, 62, 18, 26, 4, 24, 190, 6.8, 25.5, 38, 92),
  
  -- Nikita Kucherov
  (12, '2023-24', 81, 44, 100, 144, 19, 52, 16, 55, 344, 12.8, 20.2, 28, 36),
  (12, '2022-23', 82, 30, 83, 113, 13, 44, 12, 48, 316, 9.5, 19.8, 32, 41),
  
  -- Aleksander Barkov
  (15, '2023-24', 73, 23, 57, 80, 21, 32, 7, 26, 238, 9.7, 20.5, 86, 72),
  
  -- Matthew Tkachuk
  (16, '2023-24', 82, 29, 59, 88, 19, 81, 10, 32, 315, 9.2, 19.8, 198, 54),
  
  -- Jason Robertson (great value)
  (17, '2023-24', 82, 29, 51, 80, 12, 18, 11, 29, 287, 10.1, 19.2, 42, 38),
  (17, '2022-23', 82, 46, 63, 109, 8, 20, 19, 43, 354, 13.0, 19.5, 48, 42),
  
  -- Elias Pettersson
  (23, '2023-24', 82, 34, 55, 89, 13, 36, 12, 32, 324, 10.5, 20.1, 52, 48),
  (23, '2022-23', 80, 39, 63, 102, 21, 40, 15, 41, 321, 12.1, 19.8, 58, 52),
  
  -- Artemi Panarin
  (21, '2023-24', 82, 49, 71, 120, 28, 26, 21, 51, 309, 15.9, 20.4, 34, 42),
  
  -- Adam Fox
  (22, '2023-24', 72, 17, 56, 73, 11, 24, 7, 28, 189, 9.0, 24.8, 38, 112),
  
  -- Quinn Hughes
  (24, '2023-24', 78, 17, 75, 92, 21, 32, 5, 38, 214, 7.9, 24.2, 42, 98);

-- Additional seasons for contract value comparison
INSERT INTO season_stats (player_id, season, games_played, goals, assists, points, plus_minus, penalty_minutes, powerplay_goals, powerplay_points, shots, shooting_percentage, toi_per_game, hits, blocks) VALUES
  (8, '2023-24', 82, 18, 64, 82, 28, 36, 6, 36, 214, 8.4, 24.5, 52, 136),
  (8, '2022-23', 81, 9, 33, 42, 18, 30, 4, 18, 178, 5.1, 22.3, 48, 124),
  
  (11, '2023-24', 78, 42, 62, 104, 31, 42, 16, 38, 358, 11.7, 20.8, 84, 46),
  (11, '2022-23', 55, 31, 40, 71, 18, 28, 11, 26, 248, 12.5, 20.2, 62, 32),
  
  (13, '2023-24', 76, 13, 50, 63, 14, 24, 2, 18, 142, 9.2, 24.1, 58, 128),
  
  (14, '2023-24', 82, 46, 44, 90, 21, 28, 15, 32, 306, 15.0, 20.5, 68, 52),
  
  (18, '2023-24', 80, 30, 35, 65, 8, 28, 10, 24, 268, 11.2, 19.8, 92, 78),
  
  (19, '2023-24', 78, 36, 53, 89, 28, 24, 13, 32, 298, 12.1, 20.2, 52, 42),
  
  (20, '2023-24', 69, 30, 33, 63, 18, 40, 12, 24, 268, 11.2, 18.5, 185, 64),
  
  (25, '2023-24', 68, 31, 37, 68, 6, 22, 11, 25, 246, 12.6, 19.2, 84, 48),
  
  (26, '2023-24', 56, 16, 36, 52, 8, 18, 4, 18, 178, 9.0, 19.5, 96, 72),
  
  (5, '2023-24', 72, 7, 45, 52, -2, 28, 3, 18, 148, 4.7, 23.8, 86, 142),
  (5, '2022-23', 78, 10, 53, 63, 18, 32, 4, 22, 168, 6.0, 23.5, 92, 156);
