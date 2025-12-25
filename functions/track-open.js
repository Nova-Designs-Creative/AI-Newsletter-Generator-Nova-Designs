// Edge function to track email opens via tracking pixel
module.exports = async function(request) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    // Extract tracking ID from URL
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    const trackingId = pathParts[pathParts.length - 1];

    if (!trackingId) {
      // Return 1x1 transparent pixel even on error
      const pixel = Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'), c => c.charCodeAt(0));
      return new Response(pixel, {
        status: 200,
        headers: { 'Content-Type': 'image/gif', 'Cache-Control': 'no-cache' }
      });
    }

    // Use anon token for public tracking
    const client = createClient({
      baseUrl: Deno.env.get('INSFORGE_INTERNAL_URL') || 'http://insforge:7130',
      anonKey: Deno.env.get('ANON_KEY')
    });

    // Update analytics record with open timestamp
    await client.database
      .from('newsletter_analytics')
      .update({ 
        opened_at: new Date().toISOString()
      })
      .eq('id', trackingId)
      .is('opened_at', null); // Only update if not already opened

    // Return 1x1 transparent GIF pixel
    const pixel = Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'), c => c.charCodeAt(0));
    return new Response(pixel, {
      status: 200,
      headers: { 
        'Content-Type': 'image/gif',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });

  } catch (error) {
    console.error('Error tracking open:', error);
    // Return pixel even on error
    const pixel = Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'), c => c.charCodeAt(0));
    return new Response(pixel, {
      status: 200,
      headers: { 'Content-Type': 'image/gif' }
    });
  }
};
