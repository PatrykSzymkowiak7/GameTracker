using GameTracker.Application.Interfaces;
using GameTracker.Domain.Entities;
using GameTracker.Domain.Enums;
using GameTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;

namespace GameTracker.Infrastructure.Repositories
{
    public class StatisticsRepository : IStatisticsRepository
    {
        private readonly GameDbContext _context;

        public StatisticsRepository(GameDbContext context)
        {
            _context = context;
        }

        public async Task CreateAsync(DataStatistic statistic, 
            CancellationToken cancellationToken)
        {
            _context.Statistics.Add(statistic);
            await _context.SaveChangesAsync(cancellationToken);
        }

        public async Task<IReadOnlyList<DataStatistic>> GetAllStatisticsAsync(CancellationToken cancellationToken)
        {
            return await _context.Statistics
                .AsNoTracking()
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync(cancellationToken);
        }

        public async Task<IReadOnlyList<DataStatistic>> GetAllStatisticsByTypeAsync(StatisticType type, 
            CancellationToken cancellationToken)
        {
            return await _context.Statistics
                .AsNoTracking()
                .Where(s => s.StatisticType == type)
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync(cancellationToken);
        }

        public async Task SaveChangesAsync(CancellationToken cancellationToken)
        {
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}
