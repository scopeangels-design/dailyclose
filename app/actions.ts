'use server';

export async function subscribeToGetResponse(prevState: any, formData: FormData) {
  const email = formData.get('email');

  // Validation
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return { success: false, message: 'Please enter a valid email.' };
  }

  // TODO: Replace with real GetResponse API call later
  console.log('[subscribe]', email);

  return { success: true, message: 'Subscribed!' };
}


