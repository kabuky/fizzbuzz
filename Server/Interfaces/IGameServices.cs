using Server.Models;

namespace Server.Interfaces
{
    public interface IGameServices
    {
        IEnumerable<Game> GetGames();

        Game GetGame(int id);

        Game CreateGame(Game game);

        Answer StartGame(int gameId, int duration);

        Play EndGame(int gameId, int playId);

        Answer SubmitAnswer(int answerId, string answer);

        IEnumerable<Play> GetPlaysByGameId(int gameId);

        IEnumerable<Answer> GetAnswersByPlayId(int playId);
    }
}
