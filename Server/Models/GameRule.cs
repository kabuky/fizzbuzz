using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace  Server.Models
{
    public class GameRule
    {
        public int Id { get; set; }
        public int Divisor { get; set; }
        public string Word { get; set; } = "";
        public int GameId { get; set; }
    }
}