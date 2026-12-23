import assert from "node:assert/strict";
const base = "http://127.0.0.1:5312/api/";
async function request(path, method = "GET", data, expected = 200) {
  const result = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  assert.equal(result.status, expected, method + " " + path);
  if (result.ok && expected !== 204) return result.json();
}
const owner = await request(
  "tutores",
  "POST",
  { nome: "Tutor", telefone: "11000000000" },
  201,
);
const input = { nome: "Nina", especie: "Gato", idTutor: owner.idTutor };
await request("pet", "POST", { ...input, idTutor: -1 }, 409);
const pet = await request("pet", "POST", input, 201);
await request("tutores/" + owner.idTutor, "DELETE", undefined, 409);
const booking = {
  idPet: pet.idPet,
  servico: "Consulta",
  dia: "2030-05-10",
  hora: "12:30:00",
};
await request("agenda", "POST", { ...booking, hora: "12:33:00" }, 400);
const first = await request("agenda", "POST", booking, 201);
await request("agenda", "POST", booking, 409);
await request("agenda/" + first.id, "PATCH", "Cancelado", 204);
await request("agenda/" + first.id, "PATCH", "Concluído", 409);
const second = await request("agenda", "POST", booking, 201);
await request("agenda/" + second.id, "PATCH", "Concluído", 204);
assert.equal((await request("agenda?dia=" + booking.dia)).length, 2);
console.log(
  "OK · vínculos, horários, conflitos, cancelamento, reabertura e conclusão",
);
