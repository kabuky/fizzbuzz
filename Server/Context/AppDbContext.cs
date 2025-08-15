using Microsoft.EntityFrameworkCore;
using Server.Models;
using Server.Utils;

namespace Server.Context
{
    public class AppDbContext: DbContext 
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Game> Games { get; set; } = null!;
        public DbSet<GameRule> GameRules { get; set; } = null!;
        public DbSet<Play> Plays { get; set; } = null!;
        public DbSet<Answer> Answers { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<Game>()
            .HasAlternateKey(c => c.Slug)
            .HasName("AlternateKey_GameSlug");

            var game1Id = 1;
            var game2Id = 2;
            var game3Id = 3;

            var name1 = "Make America Great Again";
            var name2 = "A Promised Land";
            var name3 = "The Art of Cooking";

            // Seed Games
            modelBuilder.Entity<Game>().HasData(
                new Game 
                { 
                    Id = game1Id,
                    Name = name1, 
                    Slug = Util.Slugify(name1),
                    Author = "Donald Trump"
                },
                new Game 
                { 
                    Id = game2Id,
                    Name = name2, 
                    Slug = Util.Slugify(name2),
                    Author = "Barack Obama"
                },
                new Game 
                { 
                    Id = game3Id,
                    Name = name3, 
                    Slug = Util.Slugify(name3),
                    Author = "Gordon Ramsay"
                }
            );

            // Seed Game Rules
            modelBuilder.Entity<GameRule>().HasData(
                new GameRule { Id = 1, Divisor = 7, Word = "fizz", GameId = game1Id },
                new GameRule { Id = 2, Divisor = 3, Word = "buzz", GameId = game1Id },
                new GameRule { Id = 3, Divisor = 7, Word = "fizz", GameId = game2Id },
                new GameRule { Id = 4, Divisor = 3, Word = "buzz", GameId = game2Id },
                new GameRule { Id = 5, Divisor = 7, Word = "fizz", GameId = game3Id },
                new GameRule { Id = 6, Divisor = 3, Word = "buzz", GameId = game3Id }
            );
        }
    }
}

