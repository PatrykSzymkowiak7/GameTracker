using GameTracker.Application.Interfaces;
using GameTracker.Application.Services;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Quartz;
using System.Threading;

namespace GameTracker.Infrastructure.BackgroundJobs
{
    public class DailyStatisticBackgroundJob : IJob
    {
        private readonly IStatisticsService _statisticsService;
        private readonly ILogger<DailyStatisticBackgroundJob> _logger;

        public DailyStatisticBackgroundJob(
            IStatisticsService statisticsService, 
            ILogger<DailyStatisticBackgroundJob> logger)
        {
            _statisticsService = statisticsService;
            _logger = logger;
        }

        public async Task Execute(IJobExecutionContext context)
        {
            _logger.LogInformation("DailyStatisticsJob job start");

            try
            {
                await _statisticsService.CreateDailyStatisticAsync(context.CancellationToken);
            }
            catch(OperationCanceledException)
                when(context.CancellationToken.IsCancellationRequested)
            {
                throw;
            }
            catch(Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Failed to create daily statistics");

                throw;
            }

            _logger.LogInformation("DailyStatisticsJob job end");
        }
    }
}
