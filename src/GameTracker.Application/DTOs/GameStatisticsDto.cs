using GameTracker.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GameTracker.Application.DTOs
{
    public class GameStatisticsDto
    {
        public int TotalGames { get; set; }
        public int TotalHoursPlayed { get; set; }
        public int CompletedGames { get; set; }
        public double AverageRating { get; set; }
        public Dictionary<GameStatus, int> GamesByStatus { get; set; } = new();
    }
}
