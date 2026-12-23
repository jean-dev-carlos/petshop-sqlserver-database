# PetSystem

Agenda de uma clínica veterinária com cadastro de tutores e pacientes. Uma pessoa pode ser responsável por vários animais. A recepção consulta o dia, registra uma reserva e acompanha o atendimento até a conclusão ou o cancelamento.

[Demonstração em vídeo · 37 s](docs/demo.mp4) · [Telas](#telas) · [API](docs/API.md) · [Testes](#testes)

![Agenda da clínica](agenda.png)

## Execução local

Instale o SDK .NET 8 e rode na raiz do repositório. Abra [a agenda](http://localhost:5212).

```sh
dotnet run --project PetSystem --urls http://localhost:5212
```

O ASP.NET Core serve o frontend em HTML, CSS e JavaScript e a API. O Entity Framework Core cria o SQLite local e os exemplos na primeira execução. Para começar vazio, acrescente `--Demo=false` no primeiro uso. As datas dos exemplos são definidas na criação do banco. Em dias vazios, use o botão que leva ao último dia com atendimentos.

O arquivo original `database` documenta a modelagem em SQL Server e contém comandos DROP TABLE. Ele não é executado pela aplicação. A versão de demonstração usa CPF opcional, serviço como texto e um único calendário. O esquema usa EnsureCreated, sem migrações incrementais.

## Arquitetura

O [frontend](PetSystem/wwwroot/app.js) usa JavaScript e envia JSON para os [controladores em C#](PetSystem/Controllers). O [Program.cs](PetSystem/Program.cs) reúne os arquivos estáticos e a API no mesmo servidor. O [modelo de dados](PetSystem/Clinica.cs) define as entidades, chaves e índices usados pelo EF Core.

O [controlador da agenda](PetSystem/Controllers/AgendaController.cs) aceita horários de meia em meia hora, das 08h às 17h30. Um índice único sobre dia e hora considera apenas registros cujo status difere de `Cancelado`. Assim, duas recepcionistas não conseguem ocupar a mesma vaga. Cancelar libera o horário e preserva o atendimento no histórico. Só uma reserva agendada pode mudar de status.

```mermaid
erDiagram
    Tutores ||--o{ Pets : acompanha
    Pets ||--o{ Agenda : possui
    Tutores {
        int IdTutor PK
        string Nome
        string CPF UK
        string Telefone
    }
    Pets {
        int IdPet PK
        int IdTutor FK
        string Nome
        string Especie
        string Raca
        string Sexo
        decimal Peso
    }
    Agenda {
        int Id PK
        int IdPet FK
        date Dia
        time Hora
        string Servico
        string Status
        string Observacoes
    }
```

## Testes

Na raiz do repositório, com o SDK .NET 8 e o Node.js 20 ou superior, execute `node test.mjs`. O script compila o projeto, inicia a API em uma porta local livre e usa um SQLite temporário, removido ao final.

O [teste de integração](test.mjs) verifica vínculos entre tutores e pacientes, horários inválidos, reservas duplicadas, cancelamento, reutilização de vagas e bloqueio de alterações após a conclusão.

## Telas

A recepção agenda uma vacinação para as 08h30. Ao tentar atender outro paciente no mesmo horário, recebe um aviso. Depois de concluir a primeira consulta, a equipe pode encontrá-la pelo filtro de status.

![Formulário de agendamento](docs/reserva.png)
![Conflito entre duas reservas](docs/conflito.png)
![Agenda filtrada por atendimentos concluídos](docs/concluidos.png)

## Limites

Uso privado com dados fictícios. O sistema não tem autenticação, perfis de acesso ou prontuário. A agenda permite lançamentos retroativos. Para uma clínica com vários profissionais, inclua o profissional no índice da agenda e defina a duração de cada serviço.

Fonte Manrope e ícones Lucide com licenças em wwwroot. Fotos de demonstração do Unsplash.
- https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8
- https://images.unsplash.com/photo-1537151625747-768eb6cf92b2
- https://images.unsplash.com/photo-1552053831-71594a27632d
- https://images.unsplash.com/photo-1558788353-f76d92427f16
- https://images.unsplash.com/photo-1573865526739-10659fec78a5
- https://images.unsplash.com/photo-1583511655857-d19b40a7a54e
