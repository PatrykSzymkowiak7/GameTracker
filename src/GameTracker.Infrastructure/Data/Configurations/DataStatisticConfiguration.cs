using GameTracker.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GameTracker.Infrastructure.Data.Configurations
{
    public class DataStatisticConfiguration : IEntityTypeConfiguration<DataStatistic>
    {
        public void Configure(EntityTypeBuilder<DataStatistic> builder)
        {
            builder.HasIndex(i => i.CreatedAt);
        }
    }
}
