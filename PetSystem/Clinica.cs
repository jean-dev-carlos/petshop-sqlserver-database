using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

public class Tutor
{
    [Key] public int IdTutor { get; set; }
    [Required, StringLength(100)] public required string Nome { get; set; }
    [RegularExpression(@"\d{11}")] public string? CPF { get; set; }
    [Required, RegularExpression(@"\d{10,11}")] public required string Telefone { get; set; }
}

public class Pet
{
    [Key] public int IdPet { get; set; }
    public int IdTutor { get; set; }
    [Required, StringLength(100)] public required string Nome { get; set; }
    [Required, StringLength(50)] public required string Especie { get; set; }
    [StringLength(50)] public string? Raca { get; set; }
    [RegularExpression("M|F")] public string? Sexo { get; set; }
    [Range(0.01, 999.99)] public decimal? Peso { get; set; }
}

public class Atendimento
{
    public int Id { get; set; }
    public int IdPet { get; set; }
    public DateOnly Dia { get; set; }
    public TimeOnly Hora { get; set; }
    public required string Servico { get; set; }
    public string Status { get; set; } = "Agendado";
    public string? Observacoes { get; set; }
}

public class Clinica(DbContextOptions<Clinica> options) : DbContext(options)
{
    public DbSet<Pet> Pets => Set<Pet>();
    public DbSet<Tutor> Tutores => Set<Tutor>();
    public DbSet<Atendimento> Agenda => Set<Atendimento>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Tutor>().HasIndex(t => t.CPF).IsUnique();
        model.Entity<Pet>().HasOne<Tutor>().WithMany().HasForeignKey(p => p.IdTutor)
            .OnDelete(DeleteBehavior.Restrict);
        model.Entity<Atendimento>().HasOne<Pet>().WithMany().HasForeignKey(a => a.IdPet)
            .OnDelete(DeleteBehavior.Restrict);
        model.Entity<Atendimento>().HasIndex(a => new { a.Dia, a.Hora })
            .IsUnique().HasFilter("Status <> 'Cancelado'");
    }

    public void Popular()
    {
        var hoje = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(-3));
        string[] nomes = ["Amora", "Bento", "Luna", "Chico", "Mel", "Simba"];
        string[] racas = ["Golden Retriever", "SRD", "Corgi", "Buldogue francês", "Golden Retriever", "SRD"];
        string[] tutores = ["Marina Costa", "Rafael Lima", "Camila Santos", "Lucas Alves", "Ana Dias", "Pedro Rocha"];
        string[] servicos = ["Consulta geral", "Vacinação", "Banho e tosa", "Retorno", "Consulta geral", "Vacinação"];
        for (int i = 0; i < nomes.Length; i++)
        {
            var id = i + 1;
            Tutores.Add(new Tutor { IdTutor = id, Nome = tutores[i], Telefone = $"1100000000{id}" });
            Pets.Add(new Pet { IdPet = id, Nome = nomes[i], IdTutor = id,
                Especie = i is 1 or 5 ? "Gato" : "Cão", Raca = racas[i] });
            Agenda.Add(new Atendimento { IdPet = id, Dia = hoje, Hora = new(8 + i + (i >= 4 ? 2 : 0), i % 2 * 30),
                Servico = servicos[i], Status = i < 2 ? "Concluído" : "Agendado" });
            if (i < 3) Agenda.Add(new Atendimento { IdPet = id, Dia = hoje.AddDays(1),
                Hora = new(10 + i, 0), Servico = "Retorno" });
        }
        SaveChanges();
    }
}
