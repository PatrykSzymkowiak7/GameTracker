using GameTracker.Application.DTOs;
using GameTracker.Application.Features.Statistics;
using GameTracker.Application.Interfaces;
using GameTracker.Domain.Entities;
using GameTracker.Domain.Enums;
using GameTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GameTracker.Infrastructure.Repositories
{
    public class GameRepository : IGameRepository
    {
        private readonly GameDbContext _context;

        public GameRepository(GameDbContext context)
        {
            _context = context;
        }

        public async Task<Game> CreateAsync(Game game)
        {
            _context.Add(game);
            await _context.SaveChangesAsync();

            return game;
        }

        public async Task<bool> DeleteAsync(int id, int userId)
        {
            var game = await _context.Games.FirstOrDefaultAsync(g => 
                g.Id == id && 
                g.UserId == userId);

            if (game is null)
                return false;

            _context.Games.Remove(game);
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<(IEnumerable<Game> Items, int TotalCount)> GetAllAsync(GameQueryDto query, int userId)
        {
            IQueryable<Game> games = _context.Games
                .Include(g => g.Developer)
                .Include(g => g.Genres)
                .Include(g => g.Platforms)
                .Where(g => g.UserId == userId)
                .AsQueryable();

            if (query.Status.HasValue)
                games = games.Where(g => g.Status == query.Status.Value);

            if(query.DeveloperId.HasValue)
                games = games.Where(g => g.DeveloperId == query.DeveloperId.Value);

            if (query.GenreId.HasValue)
                games = games.Where(g => 
                    g.Genres.Any(genre => genre.Id == query.GenreId.Value));

            if (query.PlatformId.HasValue)
                games = games.Where(g =>
                    g.Platforms.Any(platform => platform.Id == query.PlatformId.Value));

            if (!string.IsNullOrWhiteSpace(query.Title))
                games = games.Where(g => g.Title.ToUpper().Contains(query.Title.ToUpper()));

            if (!string.IsNullOrWhiteSpace(query.SortBy))
            {
                games = query.SortBy.ToLower() switch
                {
                    "title" => query.Descending
                    ? games.OrderByDescending(g => g.Title)
                    : games.OrderBy(g => g.Title),

                    "rating" => query.Descending
                    ? games.OrderByDescending(g => g.Rating)
                    : games.OrderBy(g => g.Rating),

                    "hoursplayed" => query.Descending
                    ? games.OrderByDescending(g => g.HoursPlayed)
                    : games.OrderBy(g => g.HoursPlayed),

                    _ => games
                };
            }

            if (query.Page < 1)
                query.Page = 1;

            if (query.PageSize < 1)
                query.PageSize = 10;

            if (query.PageSize > 100)
                query.PageSize = 100;

            var totalCount = await games.CountAsync();

            var skip = (query.Page - 1) * query.PageSize;

            var items = await games
                .Skip(skip)
                .Take(query.PageSize)
                .ToListAsync();

            return (items, totalCount);
        }

        public async Task<Game?> GetByIdAsync(int id, int userId)
        {
            return await _context.Games
                .Include(g => g.Developer)
                .Include(g => g.Genres)
                .Include(g => g.Platforms)
                .Where(g => g.UserId == userId && g.Id == id)
                .FirstOrDefaultAsync();
        }

        public async Task UpdateAsync(Game game, int userId)
        {
            _context.Games.Update(game);
            await _context.SaveChangesAsync();
        }

        public async Task<Game?> GetByTitleAsync(string title, int userId)
        {
            return await _context.Games
                .Include(g => g.Developer)
                .Include(g => g.Genres)
                .Include(g => g.Platforms)
                .FirstOrDefaultAsync(g => g.Title == title 
                && g.UserId == userId);
        }

        public async Task<List<Genre>> GetGenresByIdsAsync(IEnumerable<int> ids)
        {
            return await _context.Genres
                .Where(g => ids.Contains(g.Id))
                .ToListAsync();
        }

        public async Task<List<GamePlatform>> GetGamePlatformsByIdsAsync(IEnumerable<int> ids)
        {
            return await _context.Platforms
                .Where(p => ids.Contains(p.Id))
                .ToListAsync();
        }

        public async Task<Developer?> GetDeveloperByIdAsync(int id)
        {
            return await _context.Developers
                .FindAsync(id);
        }

        public async Task<IEnumerable<Genre>> GetAllGenresAsync()
        {
            return await _context.Genres
                .AsNoTracking()
                .OrderBy(g => g.Name)
                .ToListAsync();
        }

        public async Task<IEnumerable<GamePlatform>> GetAllPlatformsAsync()
        {
            return await _context.Platforms
                .AsNoTracking()
                .OrderBy(g => g.Name)
                .ToListAsync();
        }

        public async Task<IEnumerable<Developer>> GetAllDevelopersAsync()
        {
            return await _context.Developers
                .AsNoTracking()
                .OrderBy(g => g.Name)
                .ToListAsync();
        }

        public async Task<UserGameStatisticResult> GetUserGameStatisticsAsync(int userId)
        {
            var games = _context.Games.Where(g => g.UserId == userId);

            var summary = await games
                .GroupBy(_ => 1)
                .Select(group => new
                {
                    TotalGames = group.Count(),
                    AverageRating = group.Average(g => g.Rating),
                    CompletedGames = group.Count(g => g.Status == GameStatus.Completed),
                    TotalHoursPlayed = group.Sum(g => g.HoursPlayed)
                })
                .FirstOrDefaultAsync();

            var gamesByStatus = await games
                .GroupBy(game => game.Status)
                .ToDictionaryAsync(
                    group => group.Key,
                    group => group.Count()
                );

            UserGameStatisticResult statistics = new()
            {
                AverageRating = summary?.AverageRating ?? 0,
                CompletedGames = summary?.CompletedGames ?? 0,
                TotalGames = summary?.TotalGames ?? 0,
                TotalHoursPlayed = summary?.TotalHoursPlayed ?? 0,
                GamesByStatus = gamesByStatus
            };

            return statistics;
        }

        public async Task<GetStatisticsResult> GetStatisticsAsync(CancellationToken cancellationToken)
        {
            var developersTask = _context.Developers.CountAsync(cancellationToken);
            var genresTask = _context.Genres.CountAsync(cancellationToken);
            var gamesTask = _context.Games.CountAsync(cancellationToken);
            var usersTask = _context.Users.CountAsync(cancellationToken);

            var result = await Task.WhenAll(developersTask, genresTask, gamesTask, usersTask);

            return new GetStatisticsResult
            {
                DevelopersCount = result[0],
                GenresCount = result[1],
                GamesCount = result[2],
                UsersCount = result[3]
            };
        }
    }
}
