using GameTracker.Application.Exceptions;
using GameTracker.Application.Interfaces;
using GameTracker.Domain.Entities;
using GameTracker.Domain.Enums;

namespace GameTracker.Application.Services
{
    public class StatisticsService : IStatisticsService
    {
        private readonly IGameRepository _gameRepository;
        private readonly IStatisticsRepository _statisticsRepository;

        public StatisticsService(
            IGameRepository gameRepository, 
            IStatisticsRepository statisticsRepository)
        {
            _gameRepository = gameRepository;
            _statisticsRepository = statisticsRepository;
        }

        public async Task CreateDailyStatisticAsync(CancellationToken cancellationToken)
        {
            var result = await _gameRepository.GetStatisticsAsync(cancellationToken);

            DataStatistic dataStatistic = new DataStatistic(
                result.GamesCount, 
                result.UsersCount, 
                result.GenresCount, 
                result.DevelopersCount,
                StatisticType.Daily);

            await _statisticsRepository.CreateAsync(dataStatistic, cancellationToken);
        }
    }
}
