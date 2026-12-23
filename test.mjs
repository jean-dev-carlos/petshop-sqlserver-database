import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

const app = "PetSystem";
execFileSync("dotnet", ["build", app, "--nologo"], { stdio: "inherit" });
const dir = mkdtempSync(join(tmpdir(), app + "-"));
const server = spawn(
  "dotnet",
  [
    "bin/Debug/net8.0/" + app + ".dll",
    "--urls",
    "http://127.0.0.1:0",
    "--Demo=false",
  ],
  {
    cwd: app,
    stdio: ["ignore", "pipe", "inherit"],
    env: {
      ...process.env,
      ConnectionStrings__Default:
        "Data Source=" + join(dir, "test.db") + ";Foreign Keys=True",
      Logging__LogLevel__Default: "Information",
    },
  },
);
const closed = once(server, "close");
const lines = createInterface({ input: server.stdout });
const timeout = setTimeout(() => server.kill(), 30000);
try {
  let url;
  for await (const line of lines) {
    const match = line.match(/Now listening on: (http:\/\/127\.0\.0\.1:\d+)/);
    if (match) {
      url = match[1];
      break;
    }
  }
  assert.ok(url, "A API não iniciou");
  server.stdout.resume();
  await verificar(url + "/api/");
} finally {
  clearTimeout(timeout);
  server.kill();
  await closed;
  rmSync(dir, { recursive: true, force: true });
}

async function verificar(base) {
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

  await request("agenda", "POST", { ...booking, hora: "18:00:00" }, 400);
  await request(
    "agenda",
    "POST",
    { ...booking, hora: "17:30:00", idPet: -1 },
    400,
  );
  await request("agenda/" + second.id, "PATCH", "Cancelado", 409);
  await request("agenda", "POST", booking, 409);
  assert.equal(await request("agenda/ultimo-dia"), booking.dia);
  await request("pet/" + pet.idPet, "DELETE", undefined, 409);
  console.log(
    "OK · vínculos, horários, conflitos, cancelamento, reabertura e conclusão",
  );
}
