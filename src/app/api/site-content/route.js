import { getSiteContent } from '@/lib/siteContent';

export const revalidate = 60;

export async function GET() {
  const result = await getSiteContent();
  if (!result) {
    return Response.json({}, {
      headers: { 'Cache-Control': 'public, s-maxage=30' },
    });
  }
  return Response.json(result, {
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
  });
}
