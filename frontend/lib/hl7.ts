type Fields = Record<string, string | null>;

export function parseHL7(raw: string) {
  const segments: Record<string, Fields> = Object.create(null);
  for (const line of raw.split(/[\r\n]+/)) {
    const f = line.split("|");
    const name = f[0];
    if (!line.trim()) continue;
    const value = (index: number) => f[index] ?? null;
    const fields = segments[name] ??= Object.create(null);
    switch (name) {
      case "MSH":
        segments.MSH = { sending_application: value(2), sending_facility: value(3),
          message_datetime: value(6), message_type: value(8), message_control_id: value(9) };
        break;
      case "PID":
        segments.PID = { patient_id: value(3), birth_date: value(7), administrative_sex: value(8) };
        break;
      case "PV1": {
        const location = (f[3] ?? "").split("^");
        segments.PV1 = { patient_class: value(2), point_of_care: location[0],
          facility: location[1] ?? null, region: location[3] ?? null, visit_number: value(19) };
        break;
      }
      case "OBX":
        fields[f[3] ?? "UNKNOWN"] = value(5);
        break;
      case "DG1":
        segments.DG1 = { diagnosis_code: value(3), diagnosis_description: value(5) ?? value(4) };
        break;
    }
  }
  const issues = ["MSH", "PID", "PV1", "OBX", "DG1"]
    .filter(name => !segments[name]).map(name => `Missing ${name} segment`);
  if (!segments.OBX?.CHIEF_COMPLAINT && !segments.OBX?.CC) issues.push("Missing chief complaint observation");
  if (!segments.DG1?.diagnosis_code) issues.push("Missing diagnosis code");
  return {
    ...segments,
    validation_status: issues.length ? "review" : "valid",
    missing_field_checks: issues,
    data_quality_issues: issues.length ? issues : ["No structural issues detected in synthetic message"]
  };
}

export function generateSample(template: string) {
  const id = Date.now().toString();
  return template.split(/[\r\n]+/).map(line => {
    const fields = line.split("|");
    if (fields[0] === "MSH") {
      fields[6] = new Date().toISOString().replace(/\D/g, "").slice(0, 12);
      fields[9] = "MSG" + id;
    }
    if (fields[0] === "PID") fields[3] = "P" + id;
    if (fields[0] === "PV1") fields[19] = "V" + id;
    if (fields[3] === "TEST_RESULT") fields[5] = Math.random() < 0.5 ? "POS" : "NEG";
    return fields.join("|");
  }).join("\n");
}
