import assert from "node:assert/strict";
import test from "node:test";

import { groupChangeRows, memberIds, memberRow, sameIds, unknownMember } from "./members.ts";

function groupState(entityId: unknown): Record<string, unknown> {
    return { state: "on", attributes: { friendly_name: "Group", entity_id: entityId } };
}

function memberState(attributes: Record<string, unknown> = {}): Record<string, unknown> {
    return {
        state: "on",
        attributes: {
            friendly_name: "Lamp",
            supported_color_modes: ["brightness"],
            brightness: 128,
            ...attributes,
        },
    };
}

test("memberIds reads an array of entity ids in group order", () => {
    assert.deepEqual(
        memberIds(groupState(["light.kitchen", "light.hall", "light.desk"]), "light.group"),
        ["light.kitchen", "light.hall", "light.desk"],
    );
});

test("memberIds accepts a comma-joined string and trims the entries", () => {
    assert.deepEqual(
        memberIds(groupState(" light.kitchen, light.hall ,light.desk"), "light.group"),
        ["light.kitchen", "light.hall", "light.desk"],
    );
});

test("memberIds drops non-light entities and empty entries", () => {
    assert.deepEqual(
        memberIds(groupState(["switch.kitchen", "light.hall", "", "  ", "sensor.x"]), "light.group"),
        ["light.hall"],
    );
});

test("memberIds drops the group itself and duplicates", () => {
    assert.deepEqual(
        memberIds(groupState(["light.group", "light.hall", "light.hall", "light.desk"]), "light.group"),
        ["light.hall", "light.desk"],
    );
});

test("memberIds returns nothing for a state without members", () => {
    assert.deepEqual(memberIds({ state: "on", attributes: {} }, "light.group"), []);
    assert.deepEqual(memberIds({ state: "on" }, "light.group"), []);
    assert.deepEqual(memberIds(null, "light.group"), []);
    assert.deepEqual(memberIds("junk", "light.group"), []);
});

test("memberRow keeps a fractional brightness as Home Assistant reported it", () => {
    const row = memberRow(memberState({ brightness: 150.45 }), "light.kitchen");

    assert.equal(row.entityId, "light.kitchen");
    assert.equal(row.name, "Lamp");
    assert.equal(row.available, true);
    assert.equal(row.lightOn, true);
    assert.equal(row.brightness, 150.45);
    assert.equal(row.known, true);
});

test("memberRow reports 0 for a lamp that is off without a brightness", () => {
    const row = memberRow({ state: "off", attributes: { friendly_name: "Hall" } }, "light.hall");

    assert.equal(row.lightOn, false);
    assert.equal(row.brightness, 0);
    assert.equal(row.known, true);
    assert.equal(row.name, "Hall");
});

test("memberRow falls back to the entity id without a friendly name", () => {
    const row = memberRow({ state: "on", attributes: {} }, "light.hall");

    assert.equal(row.name, "light.hall");
    assert.equal(row.known, true);
});

test("memberRow keeps an unusable payload unknown", () => {
    for (const state of [null, undefined, {}, "junk", 42]) {
        const row = memberRow(state, "light.hall");
        assert.deepEqual(row, unknownMember("light.hall"));
        assert.equal(row.known, false);
        assert.equal(row.name, "light.hall");
    }
});

test("memberRow keeps an unavailable lamp as a known row with its name", () => {
    const row = memberRow(memberState({ brightness: 200 }), "light.hall");
    assert.equal(row.known, true);

    const unavailable = memberRow({
        state: "unavailable",
        attributes: { friendly_name: "Hall", brightness: 150 },
    }, "light.hall");
    assert.equal(unavailable.name, "Hall");
    assert.equal(unavailable.available, false);
    assert.equal(unavailable.known, true);
    assert.equal(unavailable.brightness, 150);
});

test("memberRow keeps the last known brightness of the previous row", () => {
    const previous = memberRow(memberState({ brightness: 180 }), "light.hall");
    const row = memberRow({ state: "off", attributes: { friendly_name: "Hall" } }, "light.hall", previous);

    assert.equal(row.lightOn, false);
    assert.equal(row.brightness, 180);
    assert.equal(row.known, true);
});

test("memberRow falls back to 0 without a previous row and a brightness", () => {
    const row = memberRow({ state: "off", attributes: { friendly_name: "Hall" } }, "light.hall", undefined);

    assert.equal(row.brightness, 0);
});

test("unknownMember is the placeholder of a member without a state", () => {
    assert.deepEqual(unknownMember("light.hall"), {
        entityId: "light.hall",
        name: "light.hall",
        available: false,
        lightOn: false,
        brightness: 0,
        known: false,
    });
});

function row(overrides: Partial<ReturnType<typeof unknownMember>>): ReturnType<typeof unknownMember> {
    return { ...unknownMember("light.lamp"), ...overrides };
}

test("a group change sets the state of every known and available lamp", () => {
    const rows = [
        row({ entityId: "light.hall", available: true, known: true, lightOn: true, brightness: 40 }),
        row({ entityId: "light.desk", available: true, known: true, lightOn: false, brightness: 200 }),
    ];

    const off = groupChangeRows(rows, false, null);
    assert.deepEqual(off.map((entry) => entry.lightOn), [false, false]);
    // Each lamp keeps its own brightness: Home Assistant turns it on at the last value.
    assert.deepEqual(off.map((entry) => entry.brightness), [40, 200]);

    const bright = groupChangeRows(rows, true, 120.5);
    assert.deepEqual(bright.map((entry) => entry.lightOn), [true, true]);
    assert.deepEqual(bright.map((entry) => entry.brightness), [120.5, 120.5]);
    // The group is authoritative for the lamps it can move, nothing else changes.
    assert.equal(bright[0]?.name, rows[0]?.name);
});

test("a group change leaves unknown and unavailable lamps alone", () => {
    const unknown = row({ entityId: "light.hall" });
    const unavailable = row({ entityId: "light.desk", available: false, known: true, brightness: 90 });
    const rows = [unknown, unavailable];

    const next = groupChangeRows(rows, true, 100);

    assert.deepEqual(next, rows);
    assert.equal(next, rows);
});

test("a group change that matches every row keeps the array identity", () => {
    const rows = [row({ available: true, known: true, lightOn: true, brightness: 100 })];

    assert.equal(groupChangeRows(rows, true, 100), rows);
    assert.equal(groupChangeRows(rows, false, null) === rows, false);
});

test("sameIds compares the entity ids in order", () => {
    assert.equal(sameIds(["light.a", "light.b"], ["light.a", "light.b"]), true);
    assert.equal(sameIds([], []), true);
    assert.equal(sameIds(["light.a"], ["light.b"]), false);
    assert.equal(sameIds(["light.a", "light.b"], ["light.b", "light.a"]), false);
    assert.equal(sameIds(["light.a"], ["light.a", "light.b"]), false);
});
