using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController, Route("api/[controller]")]
public class TutoresController(Clinica db) : ControllerBase
{
    [HttpGet]
    public Task<List<Tutor>> Listar() =>
        db.Tutores.AsNoTracking().OrderBy(item => item.Nome).ToListAsync();

    [HttpPost]
    public async Task<IActionResult> Cadastrar(Tutor dados)
    {
        dados.IdTutor = 0;
        db.Tutores.Add(dados);
        await db.SaveChangesAsync();
        return StatusCode(201, dados);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Atualizar(int id, Tutor dados)
    {
        var atual = await db.Tutores.FindAsync(id);
        if (atual == null) return NotFound();
        dados.IdTutor = id;
        db.Entry(atual).CurrentValues.SetValues(dados);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Excluir(int id)
    {
        var atual = await db.Tutores.FindAsync(id);
        if (atual == null) return NotFound();
        db.Tutores.Remove(atual);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
