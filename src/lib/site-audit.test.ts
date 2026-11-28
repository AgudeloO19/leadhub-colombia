import { describe, expect, test } from "vitest";
import { analyzeHtml, isPrivateAddress } from "./site-audit";

const NOW = new Date("2026-11-06T12:00:00Z");

describe("analyzeHtml", () => {
  test("detecta un sitio moderno", () => {
    const html = `<html><head><meta name="viewport" content="width=device-width"></head>
      <body><a href="https://wa.me/573000000000">WhatsApp</a><a>Reserva tu cita</a>© 2026</body></html>`;
    expect(analyzeHtml(html, new URL("https://x.co"), NOW)).toMatchObject({
      https: true,
      mobileFriendly: true,
      hasWhatsappWidget: true,
      hasOnlineBooking: true,
      copyrightYear: 2026,
    });
  });

  test("detecta un sitio viejo sin viewport ni contacto", () => {
    const html = "<html><body>Copyright 2015-2018 Todos los derechos</body></html>";
    expect(analyzeHtml(html, new URL("http://x.co"), NOW)).toMatchObject({
      https: false,
      mobileFriendly: false,
      hasWhatsappWidget: false,
      hasOnlineBooking: false,
      copyrightYear: 2018,
    });
  });
});

describe("isPrivateAddress", () => {
  test.each(["127.0.0.1", "10.1.2.3", "192.168.0.10", "172.20.0.1", "169.254.169.254", "::1", "::ffff:10.0.0.1", "fd00::1"])(
    "%s es interna",
    (ip) => expect(isPrivateAddress(ip)).toBe(true),
  );

  test.each(["8.8.8.8", "190.85.10.1", "2800:3f0:4005::200e"])("%s es pública", (ip) =>
    expect(isPrivateAddress(ip)).toBe(false),
  );
});
