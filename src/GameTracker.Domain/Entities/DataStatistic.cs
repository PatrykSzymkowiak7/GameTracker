using GameTracker.Domain.Enums;

namespace GameTracker.Domain.Entities
{
    public class DataStatistic
    {
        public int Id { get; private set; }
        public int GamesCount { get; private set; }
        public int UsersCount { get; private set; }
        public int GenresCount { get; private set; }
        public int DevelopersCount { get; private set; }
        public DateTime CreatedAt { get; private set; }
        public StatisticType StatisticType { get; private set; }

        public DataStatistic(
            int gamesCount, 
            int usersCount, 
            int genresCount,
            int developersCount,
            StatisticType statisticType)
        {
            GamesCount = gamesCount;
            UsersCount = usersCount;
            GenresCount = genresCount;
            DevelopersCount = developersCount;
            StatisticType = statisticType;
            CreatedAt = DateTime.Now;
        }
    }
}
