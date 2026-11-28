import { describe, expect, test } from "vitest";
import { formatPhone, normalizeColombianPhone, whatsappLink } from "./phone";

describe("normalizeColombianPhone", () => {
  test("detecta celular con indicativo y espacios", () => {
    const phone = normalizeColombianPhone("+57 310 555 1234");
    expect(phone).toEqual({ national: "3105551234", e164: "+573105551234", kind: "mobile" });
  });

  test("detecta fijo de Medellín", () => {
    expect(normalizeColombianPhone("(604) 444 1234")?.kind).toBe("landline");
  });

  test("devuelve null para números incompletos o vacíos", () => {
    expect(normalizeColombianPhone("444 1234")).toBeNull();
    expect(normalizeColombianPhone("")).toBeNull();
    expect(normalizeColombianPhone(undefined)).toBeNull();
  });

  test("marca como unknown un número de 10 dígitos con prefijo raro", () => {
    expect(normalizeColombianPhone("5551234567")?.kind).toBe("unknown");
  });
});

describe("whatsappLink", () => {
  test("arma el enlace wa.me con el mensaje codificado", () => {
    const phone = normalizeColombianPhone("3105551234")!;
    expect(whatsappLink(phone, "Hola, ¿qué tal?")).toBe(
      "https://wa.me/573105551234?text=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F",
    );
  });

  test("no genera enlace para fijos", () => {
    const phone = normalizeColombianPhone("6044441234")!;
    expect(whatsappLink(phone, "Hola")).toBeNull();
  });
});

test("formatPhone agrupa 3-3-4", () => {
  expect(formatPhone(normalizeColombianPhone("3105551234")!)).toBe("310 555 1234");
});
