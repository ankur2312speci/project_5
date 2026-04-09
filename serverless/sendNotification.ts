import webPush from 'web-push';

type LambdaEvent = {
  body: string | null;
};

type LambdaResult = {
  statusCode: number;
  body: string;
};

if (process.env.WEB_PUSH_PUBLIC_KEY && process.env.WEB_PUSH_PRIVATE_KEY && process.env.WEB_PUSH_EMAIL) {
  webPush.setVapidDetails(
    `mailto:${process.env.WEB_PUSH_EMAIL}`,
    process.env.WEB_PUSH_PUBLIC_KEY,
    process.env.WEB_PUSH_PRIVATE_KEY,
  );
}

export const handler = async (event: LambdaEvent): Promise<LambdaResult> => {
  try {
    if (!event.body) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing request body' }) };
    }

    const { subscription, title, body } = JSON.parse(event.body) as {
      subscription: webPush.PushSubscription;
      title: string;
      body: string;
    };

    if (!subscription) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing subscription' }) };
    }

    await webPush.sendNotification(
      subscription,
      JSON.stringify({
        title: title || 'FlowState',
        body: body || 'You have task updates',
      }),
    );

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('sendNotification error', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to send notification' }),
    };
  }
};

export default handler;

