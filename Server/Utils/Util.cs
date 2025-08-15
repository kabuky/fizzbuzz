using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Server.Utils
{
    public class Util
    {
        /// <summary>
        /// Generates a URL-friendly slug from the given text.
        /// </summary>
        /// <param name="text">The input text to convert into a slug.</param>
        /// <returns>A URL-friendly slug.</returns>
        public static string Slugify (string text)
        {
            if (string.IsNullOrWhiteSpace(text))
            {
                return string.Empty;
            }

            // Convert to lower case
            text = text.ToLowerInvariant();

            // Replace spaces and special characters with hyphens
            text = System.Text.RegularExpressions.Regex.Replace(text, @"[^\w\s-]", "");
            text = System.Text.RegularExpressions.Regex.Replace(text, @"[\s-]+", "-");

            // Trim hyphens from the start and end
            return text.Trim('-');
        }

    }
}
