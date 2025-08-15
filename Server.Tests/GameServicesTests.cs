using Xunit;
using Microsoft.EntityFrameworkCore;
using Server.Models;
using Server.Dto;
using Server.Services;
using Microsoft.AspNetCore.Mvc;
using Moq;
using System.Threading.Tasks;
using System.Linq;
using Server.Context;
using Server.Controllers;

namespace Server.Tests;

public class GameServicesTests
{
    private AppDbContext GetInMemoryDbContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: System.Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    [Fact]
    public void CreateGame_ShouldReturnOkWithGameId()
    {
        var db = GetInMemoryDbContext();
        var controller = new GameServices(db);

        var dto = new Game
        {
            Name = "Test Game",
            Author = "Tester",
            Slug = "test-game",
            Rules = new List<GameRule>
            {
                new GameRule { Divisor = 3, Word = "fizz" },
                new GameRule { Divisor = 5, Word = "buzz" }
            }
        };

        var result = controller.CreateGame(dto);

        Assert.NotNull(result);
        Assert.IsType<Game>(result);
        Assert.Equal("Test Game", result.Name);
        Assert.Equal("Tester", result.Author);
        Assert.Equal("test-game", result.Slug);
        Assert.True(result.Id > 0, "Game ID should be greater than 0 after creation");
    }

    [Fact]
    public void GetGame_ShouldReturnNotFound_IfNotExists()
    {
        var db = GetInMemoryDbContext();
        var controller = new GameServices(db);

        var result = controller.GetGame(12345);

        Assert.Null(result);
    }

    [Fact]
    public async Task GetGame_ShouldReturnGame_IfExists()
    {
        var db = GetInMemoryDbContext();
        var controller = new GameServices(db);

        var game = new Game { Name = "Game1", Author = "Author1", Slug = "game1" };
        db.Games.Add(game);
        await db.SaveChangesAsync();

        var returnedGame = controller.GetGame(game.Id);

        Assert.NotNull(returnedGame);
        Assert.Equal("Game1", returnedGame.Name);
        Assert.Equal("Author1", returnedGame.Author);
        Assert.Equal("game1", returnedGame.Slug);
        Assert.Equal(game.Id, returnedGame.Id);
    }

    [Fact]
    public void StartGame_ShouldReturnNumber()
    {
        var db = GetInMemoryDbContext();
        var controller = new GameServices(db);

        var game = new Game { Name = "Game1", Author = "Author1", Slug = "game1" };
        db.Games.Add(game);
        db.SaveChanges();

        var answer = controller.StartGame(game.Id, 60);

        Assert.NotNull(answer);
        Assert.True(answer.RandomNumber > 0, "Next number should be greater than 0");
        Assert.True(answer.Play.Id > 0, "Play ID should be greater than 0");
    }

    [Fact]
    public void SubmitAnswer_ShouldReturnCorrectAnswer()
    {
        var db = GetInMemoryDbContext();
        var controller = new GameServices(db);

        var game = new Game { 
            Name = "Game1", 
            Author = "Author1", 
            Slug = "game1",
            Rules = new List<GameRule>
            {
                new GameRule { Divisor = 3, Word = "fizz" },
                new GameRule { Divisor = 5, Word = "buzz" }
            }
        };
        db.Games.Add(game);
        db.SaveChanges();

        var answer = controller.StartGame(game.Id, 60);
        var answerDto = new AnswerDTO { Id = answer.Play.Id, AnswerText = "fizz" };

        var nextAnswer = controller.SubmitAnswer(answerDto.Id, answerDto.AnswerText);

        Assert.NotNull(answer);
    }

    [Fact]
    public void ApplyRules_ShouldReturnCorrectString()
    {
        var db = GetInMemoryDbContext();
        var controller = new GameServices(db);

        var rules = new List<GameRule>
        {
            new GameRule { Divisor = 3, Word = "fizz" },
            new GameRule { Divisor = 5, Word = "buzz" }
        };

        var result1 = controller.ApplyRules(3, rules);
        var result2 = controller.ApplyRules(5, rules);
        var result3 = controller.ApplyRules(15, rules);
        var result4 = controller.ApplyRules(7, rules);

        Assert.Equal("fizz", result1);
        Assert.Equal("buzz", result2);
        Assert.Equal("fizzbuzz", result3);
        Assert.Equal("7", result4);
    }
}
