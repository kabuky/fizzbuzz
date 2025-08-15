namespace Server.Dto
{
    public class GameDTO
    {
        public int Id { get; set; }

        required public string Name { get; set; }

        required public string Author { get; set; }

        public List<RuleDTO> Rules { get; set; } = new List<RuleDTO>();
    }
}
