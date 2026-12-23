const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(
    new Date(),
  );
const date = (iso) => new Date(iso + "T12:00:00");
const add = (iso, n) => {
  const d = date(iso);
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("sv-SE");
};
const format = (iso, options) => date(iso).toLocaleDateString("pt-BR", options);
const photos = [
  "1558788353-f76d92427f16",
  "1513360371669-4adf3dd7dff8",
  "1537151625747-768eb6cf92b2",
  "1583511655857-d19b40a7a54e",
  "1552053831-71594a27632d",
  "1573865526739-10659fec78a5",
];
let day = today(),
  tab = "agenda",
  pets = [],
  owners = [],
  visits = [],
  status = "",
  query = "",
  revision = 0;
const pet = (id) => pets.find((p) => p.idPet === id);
const owner = (id) => owners.find((o) => o.idTutor === id);
const menu = [
  ["agenda", "Agenda", "calendar-days"],
  ["pets", "Pacientes", "paw-print"],
  ["owners", "Tutores", "users"],
];
function portrait(p) {
  const photo = photos[p.idPet - 1];
  return photo
    ? `<img alt="" src="${photo}.jpg">`
    : `<i>${icon(p.especie === "Gato" ? "cat" : "dog")}</i>`;
}
async function load() {
  const current = ++revision;
  const results = await Promise.all(
    ["pet", "tutores", "agenda?dia=" + day].map((path) => api(path)),
  );
  if (current !== revision) return;
  [pets, owners, visits] = results;
  render();
}
function render() {
  $("header").innerHTML =
    `<div class="brand">${icon("paw-print")}PetSystem</div><nav>${menu.map(([key, title, symbol]) => button(key, title, symbol, key === tab ? "active" : "")).join("")}</nav><div class="friends"></div><div class="profile flex"><i>JC</i><div>Jean Carlos<small>Recepção</small></div></div>`;
  const agenda = tab === "agenda";
  const start = add(day, -((date(day).getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => add(start, i));
  $("main").innerHTML =
    `<div class="line heading"><h1>${menu.find((m) => m[0] === tab)[1]}</h1>${agenda ? button("book", "Novo agendamento", "plus", "primary") : tab === "pets" ? button("editPet", "Novo paciente", "plus", "primary") : button("editOwner", "Novo tutor", "plus", "primary")}</div>
 ${
   agenda
     ? `<section><div class="line"><h2>${format(day, { month: "long", year: "numeric" })}</h2><div class="flex">${button("today", "Hoje")}${button("prev", "Semana anterior", "chevron-left", "square")}${button("next", "Próxima semana", "chevron-right", "square")}</div></div>
 <div class="week">${week.map((d, i) => `<button data-action="day" data-id="${i}" class="${day === d ? "selected" : ""} ${d === today() ? "today" : ""}">${format(d, { weekday: "short" }).replace(".", "")}<b>${d.slice(-2)}</b></button>`).join("")}</div></section>
 <div class="line sub"><h2>Atendimentos <span id="count"></span></h2><select aria-label="Filtrar por status"><option value="">Todos os status</option><option>Agendado</option><option>Concluído</option><option>Cancelado</option></select></div>`
     : `<div class="search">${icon("search")}<input placeholder="Buscar por nome" aria-label="Buscar por nome"></div>`
 }
 <article></article>`;
  if (agenda) {
    $("select").value = status;
    $("select").onchange = (e) => {
      status = e.target.value;
      list();
    };
  } else {
    $(".search input").value = query;
    $(".search input").oninput = (e) => {
      query = e.target.value;
      list();
    };
  }
  list();
}
function list() {
  let rows = [];
  if (tab === "agenda") {
    rows = visits
      .filter((a) => !status || a.status === status)
      .map((a) => {
        const p = pet(a.idPet);
        return `<button class="visit" data-action="detail" data-id="${a.id}"><time>${a.hora.slice(0, 5)}</time><span class="patient flex">${portrait(p)}<span>${esc(p.nome)}<small>${esc(p.raca || p.especie)}</small></span></span><span class="service">${esc(a.servico)}<small>${esc(owner(p.idTutor).nome)}</small></span><span class="badge ${a.status}">${a.status}</span>${icon("chevron-right")}</button>`;
      });
    $("#count").textContent = rows.length;
  } else {
    const isPet = tab === "pets";
    rows = (isPet ? pets : owners)
      .filter((p) => p.nome.toLowerCase().includes(query.toLowerCase()))
      .map(
        (p) =>
          `<button class="record" data-action="${isPet ? "editPet" : "editOwner"}" data-id="${p.idPet || p.idTutor}">${isPet ? portrait(p) : icon("phone")}<span>${esc(p.nome)}<small>${isPet ? esc(p.especie + " · " + owner(p.idTutor).nome) : esc(p.telefone)}</small></span>${icon("pencil")}</button>`,
      );
  }
  $("article").innerHTML =
    rows.join("") ||
    empty(
      tab === "agenda"
        ? "Nenhum atendimento para esta seleção." +
            (!status
              ? button(
                  "latest",
                  "Ver último dia com atendimentos",
                  "calendar-days",
                )
              : "")
        : "Nenhum cadastro encontrado.",
    );
}
function navigate(key) {
  tab = key;
  query = status = "";
  return load();
}
function change(d) {
  day = d;
  return navigate("agenda");
}
function remove(path, name) {
  modal(
    "Excluir cadastro",
    `<p>Excluir ${esc(name)}?</p>`,
    () => api(path, "DELETE"),
    "Excluir",
  );
}
const actions = {
  agenda: () => navigate("agenda"),
  owners: () => navigate("owners"),
  pets: () => navigate("pets"),
  day: (i) => change(add(day, i - ((date(day).getDay() + 6) % 7))),
  latest: async () => {
    const d = await api("agenda/ultimo-dia");
    if (d) return change(d);
    notify("Nenhum atendimento cadastrado.");
  },
  today: () => change(today()),
  prev: () => change(add(day, -7)),
  next: () => change(add(day, 7)),
  editOwner(id) {
    const o = owner(id) ?? {};
    modal(
      id ? "Editar tutor" : "Novo tutor",
      field("Nome", "nome", o.nome, "required maxlength=100") +
        field(
          "Telefone com DDD",
          "telefone",
          o.telefone,
          'required inputmode=numeric pattern="[0-9]{10,11}" placeholder="11999999999"',
        ),
      (d) =>
        api(id ? "tutores/" + id : "tutores", id ? "PUT" : "POST", {
          ...o,
          ...d,
        }),
      "Salvar",
      id ? button("deleteOwner", "Excluir", "trash-2", "danger", id) : "",
    );
  },
  deleteOwner: (id) => remove("tutores/" + id, owner(id).nome),
  deletePet: (id) => remove("pet/" + id, pet(id).nome),
  editPet(id) {
    if (!owners.length) return actions.editOwner(0);
    const p = pet(id) ?? {};
    modal(
      id ? "Editar paciente" : "Novo paciente",
      field("Nome", "nome", p.nome, "required maxlength=100") +
        select(
          "Tutor",
          "idTutor",
          owners.map((o) => [o.idTutor, o.nome]),
          p.idTutor,
        ) +
        select(
          "Espécie",
          "especie",
          ["Cão", "Gato", "Ave", "Coelho", "Outra"].map((s) => [s, s]),
          p.especie,
        ) +
        field("Raça", "raca", p.raca, "maxlength=50") +
        field(
          "Peso em kg",
          "peso",
          p.peso,
          "type=number step=0.01 min=0.01 max=999.99",
        ),
      (d) =>
        api(id ? "pet/" + id : "pet", id ? "PUT" : "POST", {
          ...p,
          ...d,
          peso: d.peso || null,
        }),
      "Salvar",
      id ? button("deletePet", "Excluir", "trash-2", "danger", id) : "",
    );
  },
  book() {
    if (!pets.length) return actions.editPet(0);
    const times = Array.from(
      { length: 20 },
      (_, i) =>
        String(8 + Math.floor(i / 2)).padStart(2, "0") +
        (i % 2 ? ":30" : ":00"),
    );
    const free = times.find(
      (t) =>
        !visits.some((a) => a.status !== "Cancelado" && a.hora.startsWith(t)),
    );
    modal(
      "Novo agendamento",
      select(
        "Paciente",
        "idPet",
        pets.map((p) => [p.idPet, p.nome + " · " + owner(p.idTutor).nome]),
      ) +
        select(
          "Serviço",
          "servico",
          [
            "Consulta geral",
            "Vacinação",
            "Banho e tosa",
            "Retorno",
            "Exame",
          ].map((s) => [s, s]),
        ) +
        field("Data", "dia", day, "type=date required") +
        select(
          "Horário",
          "hora",
          times.map((t) => [t, t]),
          free,
        ) +
        field("Observações", "observacoes", "", "maxlength=250"),
      async (d) => {
        await api("agenda", "POST", { ...d, hora: d.hora + ":00" });
        day = d.dia;
        status = "";
      },
      "Agendar",
    );
  },
  detail(id) {
    const a = visits.find((v) => v.id === id),
      p = pet(a.idPet),
      o = owner(p.idTutor);
    modal(
      esc(p.nome),
      `<h3>${esc(a.servico)}</h3><p>${format(day, { dateStyle: "long" })} · ${a.hora.slice(0, 5)} · ${a.status}</p><p>${esc(o.nome)} · ${esc(o.telefone)}</p><p>${esc(a.observacoes)}</p>`,
      a.status === "Agendado"
        ? () => api("agenda/" + id, "PATCH", "Concluído")
        : null,
      "Concluir",
      a.status === "Agendado"
        ? button("cancel", "Cancelar reserva", "", "danger", id)
        : "",
    );
  },
  cancel: (id) =>
    modal(
      "Cancelar reserva?",
      "<p>O horário voltará a ficar disponível.</p>",
      () => api("agenda/" + id, "PATCH", "Cancelado"),
      "Confirmar cancelamento",
    ),
};
load().catch(showError);
