const slots = new Set(["jejum", "pos-cafe", "pre-almoco", "pos-almoco", "noite"]);
const states = new Set(["recorded", "missing", "unreadable"]);

function exactKeys(x, keys) {
  return (
    x !== null &&
    typeof x === "object" &&
    !Array.isArray(x) &&
    Object.keys(x).length === keys.length &&
    keys.every((k) => Object.hasOwn(x, k))
  );
}

export function validateRecord(r) {
  const errors = [];
  if (!exactKeys(r, ["schemaVersion", "kind", "source", "caseId", "observations"])) {
    return ["Contrato inválido ou campos não permitidos"];
  }
  if (
    r.schemaVersion !== 1 ||
    r.kind !== "synthetic-glucose-log" ||
    r.source !== "synthetic-demo" ||
    r.caseId !== "DEMO-001"
  ) {
    errors.push("Somente fixture sintética autorizada");
  }
  if (!Array.isArray(r.observations) || r.observations.length < 1 || r.observations.length > 5) {
    return [...errors, "Lista de observações inválida"];
  }
  const seen = new Set();
  for (const o of r.observations) {
    if (!exactKeys(o, ["slot", "status", "value", "unit"])) {
      errors.push("Observação com campos inválidos");
      continue;
    }
    if (!slots.has(o.slot) || seen.has(o.slot)) errors.push("Horário inválido ou duplicado");
    seen.add(o.slot);
    if (!states.has(o.status) || o.unit !== "mg/dL") errors.push("Estado ou unidade inválidos");
    if (
      o.status === "recorded"
        ? !(typeof o.value === "number" && Number.isFinite(o.value) && o.value >= 0)
        : o.value !== null
    ) {
      errors.push("Valor incompatível com estado");
    }
  }
  return errors;
}

export function summarize(r) {
  if (validateRecord(r).length) throw new Error("Registro inválido");
  return {
    recorded: r.observations.filter((o) => o.status === "recorded").length,
    missing: r.observations.filter((o) => o.status === "missing").length,
    unreadable: r.observations.filter((o) => o.status === "unreadable").length
  };
}

export function exportReviewed(r, reviewed) {
  if (reviewed !== true || validateRecord(r).length) throw new Error("Conferência exigida");
  return JSON.stringify(r, null, 2);
}
