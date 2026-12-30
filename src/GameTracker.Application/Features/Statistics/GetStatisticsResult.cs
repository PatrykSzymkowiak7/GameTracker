using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GameTracker.Application.Features.Statistics
{
    public class GetStatisticsResult
    {
        public int DevelopersCount { get; set; }
        public int GamesCount { get; set; }
        public int GenresCount { get; set; }
        public int UsersCount { get; set; }
    }
}
