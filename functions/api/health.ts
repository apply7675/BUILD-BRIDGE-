export function onRequestGet(): Response {
  return new Response(
    JSON.stringify({
      ok: true,
      mode: 'free-link-only-bilingual-pwa',
      externalApisRequired: false,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}
