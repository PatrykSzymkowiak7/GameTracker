using GameTracker.Application.Features.Statistics;
using GameTracker.Application.Interfaces;
using GameTracker.Application.Services;
using GameTracker.Domain.Entities;
using Moq;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GameTracker.Application.Tests
{
    public class StatisticsServiceTests
    {
        private Mock<IGameRepository> _gameRepository;
        private Mock<IStatisticsRepository> _statisticsRepository;
        private StatisticsService _statisticsService;

        public StatisticsServiceTests()
        {
            _gameRepository = new Mock<IGameRepository>();
            _statisticsRepository = new Mock<IStatisticsRepository>();

            _statisticsService = new StatisticsService(
                _gameRepository.Object, 
                _statisticsRepository.Object);
        }

        [Fact]
        public async Task CreateDailyStatisticAsync_ShouldCreateDailyStatistic()
        {
            CancellationToken cancellationToken = new CancellationToken();

            var result = new GetStatisticsResult()
            {
                DevelopersCount = 10,
                GamesCount = 20,
                GenresCount = 5,
                UsersCount = 15
            };

            _gameRepository
                .Setup(r => r.GetStatisticsAsync(cancellationToken))
                .ReturnsAsync(result);

            await _statisticsService.CreateDailyStatisticAsync(cancellationToken);

            _statisticsRepository.Verify(
                r => r.CreateAsync(It.Is<DataStatistic>(s =>
                    s.GamesCount == 20 &&
                    s.GenresCount == 5 &&
                    s.DevelopersCount == 10 &&
                    s.StatisticType == Domain.Enums.StatisticType.Daily &&
                    s.UsersCount == 15
                    ), cancellationToken), Times.Once);
        }
    }
}
