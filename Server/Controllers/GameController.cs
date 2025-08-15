using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Server.Dto;
using Server.Interfaces;
using Server.Models;

namespace Server.Controllers
{
    [Route("api/games")]
    [ApiController]
    public class GameController : ControllerBase
    {
        private IGameServices _gameServices;

        public GameController(IGameServices gameServices)
        {
            _gameServices = gameServices;
        }

        [HttpGet]
        public ActionResult<IEnumerable<Game>> FindGames()
        {
            var games = _gameServices.GetGames();

            if (games is null)
            {
                return NotFound();
            }

            return Ok(games);
        }

        [HttpGet("{id}")]
        public ActionResult<Game> GetGameById(int id)
        {
            var game = _gameServices.GetGame(id);
            if (game == null)
            {
                return NotFound();
            }
            return Ok(game);
        }

        [HttpGet("{id}/plays")]
        public ActionResult<IEnumerable<Play>> GetPlays(int id)
        {
            var plays = _gameServices.GetPlaysByGameId(id);

            if (plays is null)
            {
                return NotFound();
            }

            return Ok(plays);
        }

        [HttpPost("{id}/start")]
        public ActionResult<Game> StartGame(int id, [FromBody] GameStartDTO gameStartDto)
        {
            if (gameStartDto == null)
            {
                return BadRequest("Duration is required.");
            }

            if (gameStartDto.Duration <= 0)
            {
                return BadRequest("Duration must be a positive integer.");
            }

            var answer = _gameServices.StartGame(id, gameStartDto.Duration);

            return Ok(answer);
        }

        [HttpPost("{id}/plays/{playId}/end")]
        public ActionResult<Game> EndGame(int id, int playId)
        {

            var answer = _gameServices.EndGame(id, playId);

            return Ok(answer);
        }

        [HttpPost("{id}/answer")]
        public ActionResult<Game> CheckAnswer(int id, [FromBody] AnswerDTO answerDto)
        {
            if (answerDto == null || string.IsNullOrEmpty(answerDto.AnswerText))
            {
                return BadRequest("Answer is required.");
            }

            var game = _gameServices.GetGame(id);

            if (game == null) return NotFound();

            var answer = _gameServices.SubmitAnswer(answerDto.Id, answerDto.AnswerText);
            return Ok(answer);
        }

        [HttpGet("{id}/plays/{playId}")]
        public IActionResult GetScores(int id, int playId)
        {
            var play = _gameServices.GetPlaysByGameId(id).FirstOrDefault(p => p.Id == playId);
            if (play == null)
            {
                return NotFound("Play not found.");
            }

            return Ok(play);
        }

        [HttpPost]
        public ActionResult<Game> CreateGame([FromBody] GameDTO gameDto)
        {
            if (gameDto == null)
            {
                return BadRequest("Game cannot be null");
            }

            if (gameDto.Rules == null || !gameDto.Rules.Any())
            {
                return BadRequest("At least one rule is required.");
            }

            try
            {
                var newGame = new Game
                {
                    Name = gameDto.Name,
                    Author = gameDto.Author,
                    Rules = gameDto.Rules.Select(r => new GameRule
                    {
                        Divisor = r.Divisor,
                        Word = r.Word,
                        GameId = gameDto.Id
                    }).ToList()
                };
                
                var result = _gameServices.CreateGame(newGame);
                return Ok(result);
            }
            catch (System.Exception ex)
            {
                return BadRequest($"An error occurred while creating the game. {ex.Message}");
            }   
        }
    }
}