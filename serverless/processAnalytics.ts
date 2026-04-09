type LambdaEvent = {
  body: string | null;
};

type LambdaResult = {
  statusCode: number;
  body: string;
};

interface AnalyticsEvent {
  type: string;
  payload: Record<string, unknown>;
  userId?: string;
  timestamp?: string;
}

export const handler = async (event: LambdaEvent): Promise<LambdaResult> => {
  try {
    if (!event.body) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing request body' }) };
    }

    const analyticsEvents = JSON.parse(event.body) as AnalyticsEvent | AnalyticsEvent[];
    const eventsArray = Array.isArray(analyticsEvents) ? analyticsEvents : [analyticsEvents];

    const enriched = eventsArray.map(e => ({
      ...e,
      timestamp: e.timestamp ?? new Date().toISOString(),
    }));

    // In a real app, you would persist to a datastore or analytics pipeline here.
    // For this internship project we log to stdout so platforms like Vercel/Netlify capture the logs.
    // eslint-disable-next-line no-console
    console.log('Processed analytics batch', JSON.stringify(enriched));

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('processAnalytics error', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to process analytics' }),
    };
  }
};

export default handler;

