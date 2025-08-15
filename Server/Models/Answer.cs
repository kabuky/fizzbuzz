using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace  Server.Models
{
    public class Answer
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        public int RandomNumber { get; set; }

        public string? AnswerText { get; set; }

        public bool IsCorrect { get; set; }

        public DateTime? CreatedAt { get; set; }

        public required Play Play { get; set; }

    }
}
