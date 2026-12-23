using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController, Route("api/[controller]")]
public class PetController(Clinica db) : ControllerBase
{
    [HttpGet]
    public Task<List<Pet>> Listar() =>
        db.Pets.AsNoTracking().OrderBy(item => item.Nome).ToListAsync();

    [HttpPost]
    public async Task<IActionResult> Cadastrar(Pet dados)
    {
        dados.IdPet = 0;
        db.Pets.Add(dados);
        await db.SaveChangesAsync();
        return StatusCode(201, dados);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Atualizar(int id, Pet dados)
    {
        var atual = await db.Pets.FindAsync(id);
        if (atual == null) return NotFound();
        dados.IdPet = id;
        db.Entry(atual).CurrentValues.SetValues(dados);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Excluir(int id)
    {
        var atual = await db.Pets.FindAsync(id);
        if (atual == null) return NotFound();
        db.Pets.Remove(atual);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
