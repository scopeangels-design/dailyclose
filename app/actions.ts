'use server';

/**
 * Validates an email address using a simple regex pattern
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export async function subscribeToGetResponse(prevState: unknown, formData: FormData) {
  const email = formData.get('email');

  // Extract and validate email
  if (!email || typeof email !== 'string') {
    return { success: false, message: 'Invalid email' };
  }

  if (!isValidEmail(email)) {
    return { success: false, message: 'Invalid email' };
  }

  // Check configuration
  const apiKey = process.env.GETRESPONSE_API_KEY;
  const campaignId = process.env.GETRESPONSE_CAMPAIGN_ID;

  if (!apiKey || !campaignId) {
    console.error('[GetResponse] Missing API configuration:', {
      hasApiKey: !!apiKey,
      hasCampaignId: !!campaignId,
    });
    return { success: false, message: 'Server configuration error' };
  }

  try {
    // Make API request to GetResponse
    const response = await fetch('https://api.getresponse.com/v3/contacts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Auth-Token': `api-key ${apiKey}`,
      },
      body: JSON.stringify({
        email: email,
        campaign: {
          campaignId: campaignId,
        },
        dayOfCycle: 0,
      }),
    });

    // Handle successful responses
    if (response.status === 200 || response.status === 202) {
      return { success: true, message: 'Subscribed successfully!' };
    }

    // Handle conflict (already subscribed)
    if (response.status === 409) {
      return { success: true, message: 'You are already on the list!' };
    }

    // Handle other errors
    const responseText = await response.text();
    console.error('[GetResponse] API Error:', {
      status: response.status,
      statusText: response.statusText,
      response: responseText,
    });

    return { success: false, message: 'Something went wrong.' };
  } catch (error) {
    // Handle network or other errors
    console.error('[GetResponse] Request failed:', error);
    return { success: false, message: 'Something went wrong.' };
  }
}


