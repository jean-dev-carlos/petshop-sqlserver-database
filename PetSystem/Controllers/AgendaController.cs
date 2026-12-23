using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

public record Reserva(int IdPet, DateOnly Dia, TimeOnly Hora,
    [Required, StringLength(80)] string Servico, [StringLength(250)] string? Observacoes);

[ApiController, Route("api/agenda")]
public class AgendaController(Clinica db) : ControllerBase
{
    [HttpGet]
    public Task<List<Atendimento>> Listar(DateOnly dia) => db.Agenda.AsNoTracking()
        .Where(a => a.Dia == dia).OrderBy(a => a.Hora).ToListAsync();

    [HttpGet("ultimo-dia")]
    public Task<DateOnly?> UltimoDia() => db.Agenda.MaxAsync(a => (DateOnly?)a.Dia);

    [HttpPost]
    public async Task<IActionResult> Agendar(Reserva dados)
    {
        if (dados.Dia == default || dados.Hora.Hour is < 8 or >= 18 ||
            dados.Hora.Ticks % TimeSpan.FromMinutes(30).Ticks != 0)
            return BadRequest("Escolha uma data e um horário de meia em meia hora, das 8h às 17h30.");
        if (!await db.Pets.AnyAsync(p => p.IdPet == dados.IdPet))
            return BadRequest("Escolha um pet cadastrado.");
        var atendimento = new Atendimento { IdPet = dados.IdPet, Dia = dados.Dia, Hora = dados.Hora,
            Servico = dados.Servico.Trim(), Observacoes = dados.Observacoes };
        db.Agenda.Add(atendimento);
        try { await db.SaveChangesAsync(); }
        catch (DbUpdateException ex) when (ex.InnerException is Microsoft.Data.Sqlite.SqliteException { SqliteExtendedErrorCode: 2067 })
        {
            return Conflict("Este horário já está reservado. Selecione outro.");
        }
        return StatusCode(201, atendimento);
    }

    [HttpPatch("{id:int}")]
    public async Task<IActionResult> Finalizar(int id, [FromBody] string status)
    {
        if (status is not ("Concluído" or "Cancelado")) return BadRequest("Status inválido.");
        var alterados = await db.Agenda.Where(a => a.Id == id && a.Status == "Agendado")
            .ExecuteUpdateAsync(s => s.SetProperty(a => a.Status, status));
        if (alterados == 1) return NoContent();
        return await db.Agenda.AnyAsync(a => a.Id == id)
            ? Conflict("Este atendimento já foi encerrado.") : NotFound();
    }
}
