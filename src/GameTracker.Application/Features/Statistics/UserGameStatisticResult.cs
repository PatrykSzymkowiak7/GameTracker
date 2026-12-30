using GameTracker.Domain.Enums;

namespace GameTracker.Domain.Entities
{
    public class UserGameStatisticResult
    {
        public int TotalGames { get; set; }
        public int TotalHoursPlayed { get; set; }
        public int CompletedGames { get; set; }
        public double AverageRating { get; set; }
        public Dictionary<GameStatus, int> GamesByStatus { get; set; } = new();
    }
}
