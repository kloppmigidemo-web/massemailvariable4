// This is a Netlify serverless function.
// It acts as a secure backend to process your email requests.

interface RequestBody {
  emails: string[];
}

// Define the shape of the function handler for TypeScript.
// In a real project, you would install `@netlify/functions` for these types.
interface HandlerEvent {
  body: string | null;
}
interface HandlerContext {}
interface HandlerResponse {
  statusCode: number;
  body: string;
}
type Handler = (
  event: HandlerEvent,
  context: HandlerContext,
) => Promise<HandlerResponse>;


const handler: Handler = async (event, context) => {
  if (event.body === null) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: "Request body is missing." }),
    };
  }
  
  const { emails } = JSON.parse(event.body) as RequestBody;
  const apiKey = process.env.SENDGRID_API_KEY;
  const senderEmail = process.env.SENDER_EMAIL;

  if (!apiKey || !senderEmail) {
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Server configuration error: API key or sender email is not set." }),
    };
  }
  
  if (!emails || emails.length === 0) {
      return {
          statusCode: 400,
          body: JSON.stringify({ message: "No emails provided to send." }),
      }
  }

  const EMAIL_SUBJECT = 'Testing email';
  const EMAIL_BODY = 'Testing body for email';
  const endpoint = 'https://api.sendgrid.com/v3/mail/send';
  
  let successfulSends = 0;
  
  for (const email of emails) {
    const data = {
      personalizations: [{ to: [{ email }] }],
      from: { email: senderEmail, name: 'Mass Email App' },
      subject: EMAIL_SUBJECT,
      content: [{ type: 'text/plain', value: EMAIL_BODY }],
    };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.status === 202) {
        successfulSends++;
      } else {
        // Log the error on the server side for debugging
        const errorBody = await response.json();
        console.error(`Failed to send email to ${email}:`, JSON.stringify(errorBody, null, 2));
      }
    } catch (error) {
       console.error(`Network error sending email to ${email}:`, error);
    }
  }

  return {
    statusCode: 200,
    body: JSON.stringify({
      sentCount: successfulSends,
      message: `Attempted to send ${emails.length} emails. ${successfulSends} were sent successfully.`,
    }),
  };
};

export { handler };
