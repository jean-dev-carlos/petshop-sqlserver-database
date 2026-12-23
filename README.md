# PetSystem

Agenda de uma clínica veterinária com cadastro de tutores e pacientes. Uma pessoa pode ser responsável por vários animais. A recepção consulta o dia, registra uma reserva e acompanha o atendimento até a conclusão ou o cancelamento.

![Agenda da clínica](agenda.png)

## Execução local

Instale o SDK .NET 8 e rode na raiz do repositório. Abra [a agenda](http://localhost:5212).

```sh
dotnet run --project PetSystem --urls http://localhost:5212
```

O ASP.NET Core serve o frontend em HTML, CSS e JavaScript e a API. O Entity Framework Core cria o SQLite local e os exemplos na primeira execução. Para começar vazio, acrescente `--Demo=false` no primeiro uso. As datas dos exemplos são definidas na criação do banco. Em dias vazios, use o botão que leva ao último dia com atendimentos.

O arquivo original `database` documenta a modelagem em SQL Server e contém comandos DROP TABLE. Ele não é executado pela aplicação. A versão de demonstração usa CPF opcional, serviço como texto e um único calendário. O esquema usa EnsureCreated, sem migrações incrementais.

## Roteiro de demonstração

1. Crie um tutor com telefone fictício e cadastre um paciente vinculado a ele.
2. Reserve uma consulta e tente marcar outro paciente na mesma data e hora.
3. Abra a primeira reserva, cancele e reutilize a vaga. Conclua a nova consulta e filtre por status.

## Integridade e testes

A agenda aceita um atendimento por intervalo de 30 minutos das 8h às 17h30, em horário de Brasília. O índice único de dia e hora exclui reservas canceladas. O PATCH em `/api/agenda/{id}` só altera atendimentos agendados. Chaves estrangeiras preservam os vínculos entre histórico, pacientes e tutores.

Para testar, inicie outra instância com um **arquivo novo a cada execução**. O teste grava dados em uma data fixa. Em outro terminal, rode `node test.mjs` com Node 20 ou superior para validar vínculos, horários e mudanças de status.

```sh
dotnet run --project PetSystem --urls http://127.0.0.1:5312 --ConnectionStrings:Default="Data Source=teste.db;Foreign Keys=True"
```

## Limites

Uso privado com dados fictícios. O sistema não tem autenticação, perfis de acesso ou prontuário. A agenda permite lançamentos retroativos. Para uma clínica com vários profissionais, inclua o profissional no índice da agenda e defina a duração de cada serviço.

Fonte Manrope e ícones Lucide com licenças em wwwroot. Fotos de demonstração do Unsplash.
- https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8
- https://images.unsplash.com/photo-1537151625747-768eb6cf92b2
- https://images.unsplash.com/photo-1552053831-71594a27632d
- https://images.unsplash.com/photo-1558788353-f76d92427f16
- https://images.unsplash.com/photo-1573865526739-10659fec78a5
- https://images.unsplash.com/photo-1583511655857-d19b40a7a54e
