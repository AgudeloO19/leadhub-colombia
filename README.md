# LeadHub

Plataforma de prospección para vender desarrollo de software y automatización a negocios en Colombia.

1. **Busca** negocios por rubro y ciudad en Google Maps (Places API).
2. **Puntúa** cada uno de 0 a 100 según su oportunidad: rubro, si tiene celular (WhatsApp), volumen de reseñas, si tiene sitio web y qué tan bueno es, y si sus reseñas dicen que no contestan (sale con la cita y la fecha).
3. **Contacta**: prepara un primer mensaje personalizado y lo abre en WhatsApp con un clic (`wa.me`). Tú lo revisas y lo envías.
4. **Propone**: genera una propuesta con soluciones, precios en COP y plazos (con Claude, o con plantilla si no hay key). Se imprime o se guarda como PDF.
5. **Sigue**: estados (nuevo → contactado → respondió → propuesta → ganado/perdido) y notas.

Hecho con Next.js, TypeScript, Google Places API y Claude.

## Pruébalo en 2 minutos

Necesitas [Node.js](https://nodejs.org) 22 o superior.

```bash
git clone https://github.com/AgudeloO19/leadhub-colombia.git
cd leadhub-colombia
npm install
cp .env.example .env.local
npm run dev
```

Abre http://localhost:3000. Sin keys, la app corre en **modo demo** con negocios inventados (WhatsApp desactivado), así que puedes probar todo el flujo sin pagar nada.

### Google Places API

1. Crea un proyecto en Google Cloud y habilita **Places API (New)**.
2. Crea una API key y restríngela a esa API.
3. Ponla en `GOOGLE_PLACES_API_KEY`. Cada búsqueda trae hasta 60 negocios (3 páginas).
   Google cobra por solicitud y da un cupo gratis mensual. Revisa los precios vigentes en la consola.
   LeadHub pide también las reseñas (Google da hasta 5 por negocio) para encontrar quejas como «no contestan» o «te dejan en visto»; eso pasa la búsqueda a la tarifa *Enterprise + Atmosphere* de Google.

### Claude (opcional)

Con `ANTHROPIC_API_KEY` las propuestas las redacta Claude a partir de los datos del negocio.

## Buenas prácticas de contacto

- Solo se usan datos **públicos de negocios** (lo que el propio negocio publica en Google).
- El primer mensaje se envía **a mano** desde tu WhatsApp. No automatices envíos masivos desde un número personal: WhatsApp lo bloquea.
- Cada mensaje ofrece la opción de no recibir más mensajes. Si alguien la pide, márcalo como **No contactar** y desaparece de la lista.
- Ley 1581 de 2012 (habeas data): si guardas datos de personas (no del negocio), informa para qué los usas y borra los que pidan eliminar.

## Desarrollo

```bash
npm test          # pruebas unitarias (vitest)
npm run typecheck
npm run build
```

Los leads se guardan en `data/leads.json` (no se sube a git). La app no tiene login: está pensada para correr en tu computador. Antes de publicarla en internet hay que agregar autenticación.

## Licencia

[MIT](LICENSE) © Jorge Agudelo
