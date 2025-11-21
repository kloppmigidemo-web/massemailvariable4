interface EmailResult {
  success: boolean;
  message: string;
  sentCount?: number;
}

/**
 * Sends a request to our secure Netlify serverless function,
 * which then handles sending emails via SendGrid.
 */
export const sendMassEmails = async (
  emails: string[]
): Promise<EmailResult> => {
  try {
    const response = await fetch('/.netlify/functions/send-emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ emails }),
    });

    const result = await response.json();

    if (!response.ok) {
      // Use the error message from the serverless function's response
      throw new Error(result.message || 'An error occurred on the server.');
    }

    return {
      success: true,
      message: result.message,
      sentCount: result.sentCount,
    };
  } catch (error: any) {
    console.error("Error calling serverless function:", error);
    return {
      success: false,
      message: error.message || 'Failed to connect to the email service.',
    };
  }
};
