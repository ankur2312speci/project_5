import { projects } from '../backend/models/data';

type LambdaEvent = {
  body: string | null;
};

type LambdaResult = {
  statusCode: number;
  body: string;
};

export const handler = async (_event: LambdaEvent): Promise<LambdaResult> => {
  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const dueSoon = projects
    .flatMap(p => p.tasks)
    .filter(t => t.dueDate && new Date(t.dueDate) <= in24h && t.status !== 'done');

  if (dueSoon.length > 0) {
    // eslint-disable-next-line no-console
    console.log(
      'Tasks due soon (next 24h):',
      dueSoon.map(t => ({ id: t.id, title: t.title, dueDate: t.dueDate })),
    );
  } else {
    // eslint-disable-next-line no-console
    console.log('No tasks due in the next 24h');
  }

  // In a production system you would lookup user push subscriptions and call the sendNotification function.

  return {
    statusCode: 200,
    body: JSON.stringify({ success: true, count: dueSoon.length }),
  };
};

export default handler;

