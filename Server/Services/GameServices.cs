using Server.Context;
using Server.Interfaces;
using Server.Models;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using Server.Utils;

namespace Server.Services
{
    public class GameServices : IGameServices
    {
        private readonly AppDbContext _context;

        public GameServices(AppDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Retrieves a game by its ID, including its rules.
        /// </summary>
        /// <param name="id">The ID of the game to retrieve.</param>
        /// <returns>The game with the specified ID, or null if not found.</returns>
        public Game GetGame(int id)
        {
            return _context.Games.Include(g => g.Rules).FirstOrDefault(p => p.Id == id);
        }

        /// <summary>
        /// Retrieves all games from the database.
        /// </summary>
        /// <returns>A list of all games.</returns>
        public IEnumerable<Game> GetGames()
        {
            return _context.Games.ToList();
        }

        /// <summary>
        /// Creates a new game in the database.
        /// </summary>
        /// <param name="game">The game object to create.</param>
        /// <returns>The created game object.</returns>
        public Game CreateGame(Game game)
        {
            // Check if slug already exists
            string slug = Util.Slugify(game.Name);
            if (_context.Games.Any(g => g.Slug == slug))
            {
                throw new ArgumentException("A game with this name already exists.");
            }
            _context.Games.Add(game);
            _context.SaveChanges();
            return game;
        }

        /// <summary>
        /// Starts a game session with the specified game ID and duration.
        /// </summary>
        /// <param name="gameId">The ID of the game to start.</param>
        /// <param name="duration">The duration of the game session in seconds.</param> 
        /// <returns>The ID of the created play session and the next random number.</returns>
        public Answer StartGame(int gameId, int duration)
        {
            var game = _context.Games.Find(gameId);
            if (game == null)
            {
                throw new ArgumentException("Game not found");
            }

            var createdAt = DateTime.UtcNow;

            var play = new Play
            {
                Duration = duration,
                Game = game,
                CreatedAt = createdAt,
                EndedAt = createdAt.AddSeconds(duration)
            };

            _context.Plays.Add(play);

            var answer = new Answer
            {
                RandomNumber = new Random().Next(1, 1000), // Generate a random number between 1 and 1000
                Play = play,
                CreatedAt = createdAt
            };
            _context.Answers.Add(answer);

            _context.SaveChanges();

            return answer;
        }

        public Play EndGame (int gameId, int playId)
        {
            // Get current play and validate
            var play = _context.Plays.Include(p => p.Game).FirstOrDefault(p => p.Id == playId && p.Game.Id == gameId);
            if (play == null)
            {
                throw new ArgumentException("Play not found");
            }

            // Update the ended time
            play.EndedAt = DateTime.UtcNow;
            _context.Plays.Update(play);
            _context.SaveChanges();

            return play;
        }

        public Answer SubmitAnswer(int answerId, string answerText)
        {
            // Get current answer and validate
            var answer = _context.Answers.Include(p => p.Play).FirstOrDefault(p => p.Id == answerId);
            if (answer == null)
            {
                throw new ArgumentException("Answer not found");
            }

            var play = _context.Plays.Include(p => p.Game).FirstOrDefault(p => p.Id == answer.Play.Id);

            if (play == null)
            {
                throw new ArgumentException("Play not found");
            }

            var game = _context.Games.Include(g => g.Rules).FirstOrDefault(g => g.Id == play.Game.Id);
            if (game == null)
            {
                throw new ArgumentException("Game not found");
            }

            var expectedAnswer = ApplyRules(answer.RandomNumber, game.Rules);
            var isCorrect = string.Equals(expectedAnswer, answerText.Trim(), StringComparison.OrdinalIgnoreCase);

            // Update current answer
            answer.AnswerText = answerText;
            answer.IsCorrect = isCorrect;
            answer.CreatedAt = DateTime.UtcNow;
            _context.Answers.Update(answer);

            if (isCorrect)
            {
                play.TotalCorrectAnswers++;
            }
            else
            {
                play.TotalWrongAnswers++;
            }
            _context.Plays.Update(play);

            // Create a new answer record
            var nextNumber = GetNextRandomNumber(play.Id);
            var newAnswer = new Answer
            {
                Play = play,
                RandomNumber = nextNumber,
            };

            _context.Answers.Add(newAnswer);
            _context.SaveChanges();

            return newAnswer;
        }

        public IEnumerable<Play> GetPlaysByGameId(int gameId)
        {
            return _context.Plays
                .Where(p => p.Game.Id == gameId)
                .Include(p => p.Game)
                .ToList();
        }

        public IEnumerable<Answer> GetAnswersByPlayId(int playId)
        {
            return _context.Answers
                .Where(a => a.Play.Id == playId)
                .Include(a => a.Play)
                .ToList();
        }

        public string ApplyRules(int number, List<GameRule> rules)
        {
            var result = "";
            foreach (var rule in rules)
            {
                if (number % rule.Divisor == 0)
                    result += rule.Word;
            }
            return result == "" ? number.ToString() : result;
        }

        private List<int> GetUsedNumbers(int playId)
        {
            return _context.Answers
                .Where(a => a.Play.Id == playId)
                .Select(a => a.RandomNumber)
                .ToList();
        }

        private int GetNextRandomNumber(int playId)
        {
            var usedNumbers = GetUsedNumbers(playId);
            int num;
            do
            {
                num = new Random().Next(1, 1000); // Generate a random number between 1 and 1000
            } while (usedNumbers.Contains(num));
            return num;
        }


    }
}