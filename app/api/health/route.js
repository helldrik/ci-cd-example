// Read at request time: Coolify provides SOURCE_COMMIT to the running container.
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ status: 'ok', commit: process.env.SOURCE_COMMIT || 'local' }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
