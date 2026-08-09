const VERIFICATION_TOKEN = 'google-site-verification: google746c0df948a91617.html';

export const dynamic = 'force-static';

export function GET() {
  return new Response(VERIFICATION_TOKEN, {
    headers: {
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Content-Type': 'text/html; charset=utf-8',
    },
  });
}
