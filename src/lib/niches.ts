// Catálogo de nichos: qué buscar en Google, qué les duele y qué les ofrecemos.
// Los rangos de precio son referenciales (COP) y se pueden ajustar aquí.

export interface Solution {
  readonly title: string;
  readonly description: string;
  readonly priceFromCop: number;
  readonly priceToCop: number;
  readonly weeks: string;
}

export interface Niche {
  readonly id: string;
  readonly label: string;
  readonly searchTerms: readonly string[];
  /** Cuanto más alto, más valor tiene la automatización para ese tipo de negocio (0–20). */
  readonly automationFit: number;
  readonly pains: readonly string[];
  readonly hook: string; // frase corta para el primer mensaje
  readonly solutions: readonly Solution[];
}

const WHATSAPP_BOT: Solution = {
  title: "Asistente de WhatsApp 24/7",
  description:
    "Responde preguntas frecuentes, toma datos del cliente y agenda o pasa el caso a una persona cuando hace falta.",
  priceFromCop: 2_500_000,
  priceToCop: 6_000_000,
  weeks: "2–4 semanas",
};

const WEBSITE: Solution = {
  title: "Sitio web rápido con captura de clientes",
  description:
    "Página optimizada para celular y Google, con botón de WhatsApp y formulario que llega directo a tu CRM.",
  priceFromCop: 1_800_000,
  priceToCop: 4_500_000,
  weeks: "2–3 semanas",
};

const CRM_FOLLOWUP: Solution = {
  title: "CRM y seguimiento automático",
  description:
    "Cada interesado queda registrado; el sistema le escribe en el momento correcto y te avisa a quién llamar hoy.",
  priceFromCop: 3_500_000,
  priceToCop: 9_000_000,
  weeks: "3–6 semanas",
};

export const NICHES: readonly Niche[] = [
  {
    id: "clinicas",
    label: "Clínicas y consultorios",
    searchTerms: ["clínica odontológica", "centro de estética", "fisioterapia", "consultorio médico"],
    automationFit: 20,
    pains: [
      "Pacientes que no llegan a la cita (inasistencias)",
      "Recepción saturada respondiendo lo mismo por WhatsApp",
      "Agenda en papel o en hojas de cálculo",
    ],
    hook: "ayudamos a clínicas a reducir las inasistencias con recordatorios y agenda automática por WhatsApp",
    solutions: [
      {
        title: "Agenda en línea + recordatorios automáticos",
        description:
          "El paciente reserva solo, recibe recordatorio 24 h antes y confirma o reprograma desde WhatsApp.",
        priceFromCop: 3_000_000,
        priceToCop: 7_000_000,
        weeks: "3–4 semanas",
      },
      WHATSAPP_BOT,
      CRM_FOLLOWUP,
    ],
  },
  {
    id: "restaurantes",
    label: "Restaurantes y comercio",
    searchTerms: ["restaurante", "panadería", "tienda de ropa", "ferretería", "comidas rápidas domicilios"],
    automationFit: 14,
    pains: [
      "Pedidos por WhatsApp que se pierden o se anotan mal",
      "Depender de apps de domicilios que cobran comisiones altas",
      "Inventario que no cuadra",
    ],
    hook: "ayudamos a negocios como el tuyo a recibir pedidos propios por WhatsApp sin pagar comisiones a las apps",
    solutions: [
      {
        title: "Catálogo y pedidos propios por WhatsApp",
        description:
          "Menú o catálogo en línea, el cliente arma su pedido y llega ordenado a cocina o bodega, sin comisiones.",
        priceFromCop: 2_000_000,
        priceToCop: 5_500_000,
        weeks: "2–4 semanas",
      },
      {
        title: "Control de inventario y ventas",
        description: "Inventario que se descuenta con cada venta, alertas de faltantes y reporte diario.",
        priceFromCop: 3_000_000,
        priceToCop: 8_000_000,
        weeks: "4–6 semanas",
      },
      WEBSITE,
    ],
  },
  {
    id: "inmobiliarias",
    label: "Inmobiliarias",
    searchTerms: ["inmobiliaria", "arrendamientos", "finca raíz"],
    automationFit: 18,
    pains: [
      "Interesados de portales que nadie contacta a tiempo",
      "Agendar visitas a mano",
      "Cobro y seguimiento de arriendos",
    ],
    hook: "ayudamos a inmobiliarias a responder en minutos a cada interesado y agendar visitas automáticamente",
    solutions: [
      CRM_FOLLOWUP,
      {
        title: "Agendamiento de visitas automático",
        description: "El interesado elige horario disponible del asesor y recibe la confirmación con ubicación.",
        priceFromCop: 2_500_000,
        priceToCop: 5_000_000,
        weeks: "2–3 semanas",
      },
      WHATSAPP_BOT,
    ],
  },
  {
    id: "servicios",
    label: "Servicios (talleres, gimnasios, abogados)",
    searchTerms: ["taller mecánico", "gimnasio", "abogados", "contadores", "peluquería"],
    automationFit: 15,
    pains: [
      "Clientes que preguntan precios y desaparecen",
      "Cobros y renovaciones manuales",
      "Sin forma de saber qué cliente volver a llamar",
    ],
    hook: "ayudamos a negocios de servicios a automatizar cotizaciones, citas y cobros recurrentes",
    solutions: [
      {
        title: "Cotizador y citas automáticas",
        description: "El cliente cotiza en línea, agenda y recibe recordatorios; tú solo atiendes.",
        priceFromCop: 2_500_000,
        priceToCop: 6_000_000,
        weeks: "3–4 semanas",
      },
      {
        title: "Membresías y cobros recurrentes",
        description: "Recordatorios de pago, renovación y reportes de clientes activos e inactivos.",
        priceFromCop: 3_000_000,
        priceToCop: 7_500_000,
        weeks: "3–5 semanas",
      },
      WEBSITE,
    ],
  },
  {
    id: "otro",
    label: "Otro (búsqueda libre)",
    searchTerms: [],
    automationFit: 10,
    pains: [
      "Atención por WhatsApp que depende de una sola persona",
      "Clientes interesados que no reciben seguimiento",
      "Procesos repetitivos hechos a mano",
    ],
    hook: "ayudamos a negocios como el tuyo a automatizar la atención y el seguimiento de clientes",
    solutions: [WHATSAPP_BOT, CRM_FOLLOWUP, WEBSITE],
  },
];

export const CITIES = ["Medellín", "Bogotá", "Envigado", "Sabaneta", "Itagüí", "Bello", "Rionegro", "Neiva"] as const;

export function findNiche(id: string): Niche | undefined {
  return NICHES.find((niche) => niche.id === id);
}

export function formatCop(value: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
}
