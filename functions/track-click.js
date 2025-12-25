// Edge function to track link clicks and redirect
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
    // Extract tracking ID and destination URL from query params
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    const trackingId = pathParts[pathParts.length - 1];
    const destinationUrl = url.searchParams.get('url');

    if (!trackingId || !destinationUrl) {
      return new Response('Invalid tracking parameters', { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'text/plain' }
      });
    }

    // Use anon token for public tracking
    const client = createClient({
      baseUrl: Deno.env.get('INSFORGE_INTERNAL_URL') || 'http://insforge:7130',
      anonKey: Deno.env.get('ANON_KEY')
    });

    // Get current analytics record
    const { data: analytics } = await client.database
      .from('newsletter_analytics')
      .select('*')
      .eq('id', trackingId)
      .single();

    if (analytics) {
      const clickCount = (analytics.click_count || 0) + 1;
      const linksClicked = analytics.links_clicked || [];
      
      // Add clicked link to array if not already there
      if (!linksClicked.includes(destinationUrl)) {
        linksClicked.push(destinationUrl);
      }

      // Update analytics record
      await client.database
        .from('newsletter_analytics')
        .update({ 
          clicked_at: new Date().toISOString(),
          click_count: clickCount,
          links_clicked: linksClicked
        })
        .eq('id', trackingId);
    }

    // Redirect to destination URL
    return new Response(null, {
      status: 302,
      headers: {
        'Location': destinationUrl,
        ...corsHeaders
      }
    });

  } catch (error) {
    console.error('Error tracking click:', error);
    // Redirect anyway even on error
    const url = new URL(request.url);
    const destinationUrl = url.searchParams.get('url') || 'https://example.com';
    
    return new Response(null, {
      status: 302,
      headers: { 'Location': destinationUrl }
    });
  }
};
