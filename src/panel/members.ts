import { parseLampState } from "./lampState.ts";

/** One lamp of a Home Assistant light group, as far as the popup shows it. */
export interface MemberRow {
    entityId: string;
    name: string;
    available: boolean;
    lightOn: boolean;
    /** 0..255; fractional when Home Assistant reported a fraction. */
    brightness: number;
    /** false until a state for this entity arrived. */
    known: boolean;
}

const LIGHT_PREFIX = "light.";

// A member row carries no color of its own: the wheel belongs to the group.
const NO_COLOR = { supportsColor: false, hue01: 0, saturation01: 0 };

function attributesOf(state: unknown): Record<string, unknown> | null {
    if (!state || typeof state !== "object")
        return null;
    const attributes = (state as { attributes?: unknown }).attributes;
    if (!attributes || typeof attributes !== "object")
        return null;
    return attributes as Record<string, unknown>;
}

// Home Assistant reports the members either as an array or as a comma-joined string.
function listedIds(value: unknown): string[] {
    if (Array.isArray(value))
        return value.map((item) => String(item));
    if (typeof value === "string")
        return value.split(",");
    return [];
}

/** Members taken from the group state (`state.attributes.entity_id`), in group order. */
export function memberIds(state: unknown, groupEntityId: unknown): string[] {
    const attributes = attributesOf(state);
    if (!attributes)
        return [];

    const group = typeof groupEntityId === "string" ? groupEntityId : "";
    const ids: string[] = [];
    for (const listed of listedIds(attributes.entity_id)) {
        const entityId = listed.trim();
        if (entityId.indexOf(LIGHT_PREFIX) !== 0 || entityId === group)
            continue;
        if (ids.indexOf(entityId) < 0)
            ids.push(entityId);
    }
    return ids;
}

/** Placeholder for a member without a state yet; the name appears after the first poll. */
export function unknownMember(entityId: string): MemberRow {
    return {
        entityId: entityId,
        name: entityId,
        available: false,
        lightOn: false,
        brightness: 0,
        known: false,
    };
}

/**
 * Row from a member state; an unusable payload stays unknown, an unavailable lamp keeps its name.
 * A state without brightness keeps the last known value of the previous row.
 */
export function memberRow(state: unknown, entityId: unknown, previous?: MemberRow): MemberRow {
    const id = typeof entityId === "string" ? entityId : String(entityId || "");
    const parsed = parseLampState(state, id, NO_COLOR);
    if (!parsed)
        return unknownMember(id);

    let brightness = 0;
    if (parsed.brightness !== undefined)
        brightness = parsed.brightness;
    else if (previous)
        brightness = previous.brightness;

    return {
        entityId: id,
        name: parsed.displayName,
        available: parsed.available,
        lightOn: parsed.lightOn,
        brightness: brightness,
        known: true,
    };
}

/**
 * Group change applied to the rows the group can actually move.
 * A lamp without a state or an unavailable one keeps its row, and a change that
 * matches every row returns the same array, so the QML model keeps its identity.
 */
export function groupChangeRows(rows: MemberRow[], lightOn: boolean, brightness: number | null): MemberRow[] {
    let next: MemberRow[] | null = null;
    for (let i = 0; i < rows.length; ++i) {
        const row = rows[i];
        if (!row?.known || !row.available)
            continue;

        const value = brightness === null ? row.brightness : brightness;
        if (row.lightOn === lightOn && row.brightness === value)
            continue;
        if (!next)
            next = rows.slice();
        next[i] = {
            entityId: row.entityId,
            name: row.name,
            available: row.available,
            lightOn: lightOn,
            brightness: value,
            known: row.known,
        };
    }
    return next || rows;
}

/** Same entity ids in the same order. */
export function sameIds(first: string[], second: string[]): boolean {
    if (first.length !== second.length)
        return false;
    for (let i = 0; i < first.length; ++i) {
        if (first[i] !== second[i])
            return false;
    }
    return true;
}
