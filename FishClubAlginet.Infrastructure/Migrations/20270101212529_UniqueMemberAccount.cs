using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FishClubAlginet.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UniqueMemberAccount : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Permite aplicar la protección local antes de desplegar la API actualizada.
            migrationBuilder.Sql("DROP INDEX IF EXISTS \"IX_Fishermen_UserId\"");
            migrationBuilder.CreateIndex(
                name: "IX_Fishermen_UserId",
                table: "Fishermen",
                column: "UserId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Fishermen_UserId",
                table: "Fishermen");
        }
    }
}
