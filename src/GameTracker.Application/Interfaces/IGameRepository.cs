using GameTracker.Application.DTOs;
using GameTracker.Application.Features.Statistics;
using GameTracker.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GameTracker.Application.Interfaces
{
    public interface IGameRepository
    {
        Task<(IEnumerable<Game> Items, int TotalCount)> GetAllAsync(GameQueryDto query, int userId);
        Task<Game?> GetByIdAsync(int id, int userId);
        Task<Game> CreateAsync(Game game);
        Task UpdateAsync(Game game, int userId);
        Task<bool> DeleteAsync(int id, int userId);
        Task<Game?> GetByTitleAsync(string title, int userId);
        Task<List<Genre>> GetGenresByIdsAsync(IEnumerable<int> ids);
        Task<List<GamePlatform>> GetGamePlatformsByIdsAsync(IEnumerable<int> ids);
        Task<Developer?> GetDeveloperByIdAsync(int id);
        Task<IEnumerable<Genre>> GetAllGenresAsync();
        Task<IEnumerable<GamePlatform>> GetAllPlatformsAsync();
        Task<IEnumerable<Developer>> GetAllDevelopersAsync();
        Task<UserGameStatisticResult> GetUserGameStatisticsAsync(int userId);
        Task<GetStatisticsResult> GetStatisticsAsync(CancellationToken cancellationToken);
    }
}
