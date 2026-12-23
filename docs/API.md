# PetSystem · API HTTP

Base local `http://localhost:5212/api`. Use `Content-Type: application/json`. Cadastre o tutor antes do paciente e informe o ID devolvido em cada etapa.

| Método | Caminho | Corpo ou consulta | Sucesso |
|---|---|---|---|
| GET | /tutores | Lista de tutores | 200 |
| POST | /tutores | `{"nome":"Ana","telefone":"11000000000"}` | 201 |
| PUT | /tutores/{id} | Cadastro completo do tutor | 204 |
| DELETE | /tutores/{id} | Tutor sem pacientes | 204 |
| GET | /pet | Lista de pacientes | 200 |
| POST | /pet | `{"idTutor":1,"nome":"Nina","especie":"Gato"}` | 201 |
| PUT | /pet/{id} | Cadastro completo do paciente | 204 |
| DELETE | /pet/{id} | Paciente sem histórico | 204 |
| GET | /agenda?dia=2030-05-10 | Atendimentos por horário | 200 |
| GET | /agenda/ultimo-dia | Maior data registrada | 200 ou 204 se vazia |
| POST | /agenda | Reserva abaixo | 201 |
| PATCH | /agenda/{id} | String JSON `"Concluído"` ou `"Cancelado"` | 204 |

O telefone tem 10 ou 11 dígitos. O CPF é opcional, único e tem 11 dígitos quando informado. O cadastro do paciente aceita também `raca`, `sexo` (M ou F) e `peso`.

## Reservar uma vaga

```json
{"idPet":1,"dia":"2030-05-10","hora":"12:30:00","servico":"Consulta","observacoes":"Retorno"}
```

A agenda usa data e hora locais, sem deslocamento de fuso no JSON. O campo `observacoes` é opcional.

## Cancelar a reserva 1

```sh
curl -i -X PATCH -H 'Content-Type: application/json' -d '"Cancelado"' http://localhost:5212/api/agenda/1
```

- **400** indica dados inválidos, como horário fora da grade, paciente inexistente na reserva ou status desconhecido.
- **404** indica ID de rota inexistente.
- **409** indica horário ocupado, atendimento já encerrado ou violação de vínculo ou unicidade no banco.
