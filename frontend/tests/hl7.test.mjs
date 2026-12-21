import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { generateSample, parseHL7 } from "../lib/hl7.ts";
import { hl7Fallback } from "../lib/mock-data.ts";

test("generated samples have fresh IDs and pass local validation", () => {
  const sample = parseHL7(generateSample(hl7Fallback));
  assert.equal(sample.validation_status, "valid");
  assert.notEqual(sample.MSH.message_control_id, parseHL7(hl7Fallback).MSH.message_control_id);
  assert.ok(sample.PV1.visit_number);
});

test("local checks agree with the Python parser", () => {
  const cases = [
    hl7Fallback, generateSample(hl7Fallback), hl7Fallback.replaceAll("\r", "\r\n"),
    "", "MSH|", "PID|1\nDG1|1||", hl7Fallback.replace("|CC|", "|CHIEF_COMPLAINT|"),
    hl7Fallback.replace("|CC|", "|OTHER|"), "OBX|1|TX|__proto__||test"
  ];
  const expected = execFileSync("python3", ["-c", `
import json, sys
from app.services.hl7 import parse_hl7_message
print(json.dumps([parse_hl7_message(raw) for raw in json.load(sys.stdin)]))
`], { cwd: new URL("../../backend/", import.meta.url), input: JSON.stringify(cases) });
  assert.deepEqual(JSON.parse(JSON.stringify(cases.map(parseHL7))), JSON.parse(expected));
});
