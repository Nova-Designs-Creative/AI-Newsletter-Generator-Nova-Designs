// Edge function to send scheduled newsletters
module.exports = async function(request) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    // Extract token from request headers
    const authHeader = request.headers.get('Authorization');
    const userToken = authHeader ? authHeader.replace('Bearer ', '') : null;

    // Create client with user's token
    const client = createClient({
      baseUrl: Deno.env.get('INSFORGE_INTERNAL_URL') || 'http://insforge:7130',
      edgeFunctionToken: userToken
    });

    // Get authenticated user
    const { data: userData } = await client.auth.getCurrentUser();
    if (!userData?.user?.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Get request body
    const body = await request.json();
    const { newsletterId } = body;

    if (!newsletterId) {
      return new Response(JSON.stringify({ error: 'Newsletter ID required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Get newsletter details
    const { data: newsletter, error: nlError } = await client.database
      .from('newsletters')
      .select('*')
      .eq('id', newsletterId)
      .eq('user_id', userData.user.id)
      .single();

    if (nlError || !newsletter) {
      return new Response(JSON.stringify({ error: 'Newsletter not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Get active subscribers
    const { data: subscribers } = await client.database
      .from('subscribers')
      .select('*')
      .eq('user_id', userData.user.id)
      .eq('status', 'active');

    if (!subscribers || subscribers.length === 0) {
      return new Response(JSON.stringify({ 
        error: 'No active subscribers found',
        message: 'Add subscribers before sending newsletter'
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Update newsletter status to sending
    await client.database
      .from('newsletters')
      .update({ status: 'sending' })
      .eq('id', newsletterId);

    // Simulate email sending (in production, use SendGrid, AWS SES, etc.)
    const emailPromises = subscribers.map(async (subscriber) => {
      // Create analytics record
      const { data: analyticsData } = await client.database
        .from('newsletter_analytics')
        .insert([{
          newsletter_id: newsletterId,
          subscriber_id: subscriber.id,
          opened_at: null,
          clicked_at: null,
          click_count: 0,
          links_clicked: []
        }])
        .select()
        .single();

      // Generate tracking URL
      const trackingId = analyticsData?.id || '';
      const baseUrl = 'https://aictje5a.us-east.insforge.app';
      
      // In production, send actual email with:
      // - Tracking pixel: <img src="${baseUrl}/track-open/${trackingId}" />
      // - Wrapped links: ${baseUrl}/track-click/${trackingId}?url=...
      
      return {
        email: subscriber.email,
        status: 'sent',
        trackingId
      };
    });

    const results = await Promise.all(emailPromises);

    // Update newsletter status to sent
    await client.database
      .from('newsletters')
      .update({ 
        status: 'sent',
        sent_at: new Date().toISOString()
      })
      .eq('id', newsletterId);

    return new Response(JSON.stringify({ 
      success: true,
      message: `Newsletter sent to ${results.length} subscribers`,
      sentCount: results.length,
      results
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error sending newsletter:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to send newsletter',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
};
