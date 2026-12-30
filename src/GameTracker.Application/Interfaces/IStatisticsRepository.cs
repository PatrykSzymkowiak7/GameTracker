using GameTracker.Domain.Entities;
using GameTracker.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GameTracker.Application.Interfaces
{
    public interface IStatisticsRepository
    {
        Task SaveChangesAsync(CancellationToken cancellationToken);
        Task<IReadOnlyList<DataStatistic>> GetAllStatisticsAsync(CancellationToken cancellationToken);
        Task<IReadOnlyList<DataStatistic>> GetAllStatisticsByTypeAsync(StatisticType type, CancellationToken cancellationToken);
        Task CreateAsync(DataStatistic statistic, CancellationToken cancellationToken);
    }
}
