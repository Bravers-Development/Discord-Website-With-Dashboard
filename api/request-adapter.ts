import type { ApiHandler, ServerEnvironment } from './runtime';

function addQueryValue(
  query: Record<string, string | string[] | undefined>,
  key: string,
  value: string,
): void {
  const existing = query[key];
  if (existing === undefined) query[key] = value;
  else if (Array.isArray(existing)) existing.push(value);
  else query[key] = [existing, value];
}

export async function handleApiRequest(
  request: Request,
  handler: ApiHandler,
  env: ServerEnvironment,
  routePath: string[] = [],
): Promise<Response> {
  const url = new URL(request.url);
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });

  const query: Record<string, string | string[] | undefined> = {};
  url.searchParams.forEach((value, key) => addQueryValue(query, key, value));
  if (routePath.length > 0) query.path = routePath;

  let body: unknown;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const rawBody = await request.text();
    if (rawBody) {
      if (headers['content-type']?.includes('application/json')) {
        try {
          body = JSON.parse(rawBody);
        } catch {
          return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
        }
      } else {
        body = rawBody;
      }
    }
  }

  const apiRequest = { method: request.method, headers, body, query };
  const responseHeaders = new Headers();
  let status = 200;
  let responseBody: string | null = null;
  const apiResponse = {
    setHeader(name: string, value: string) {
      responseHeaders.set(name, value);
    },
    status(code: number) {
      status = code;
      return apiResponse;
    },
    json(value: unknown) {
      responseHeaders.set('Content-Type', 'application/json; charset=utf-8');
      responseBody = JSON.stringify(value);
    },
    end() {
      responseBody = null;
    },
  };

  await handler(apiRequest, apiResponse, env);
  return new Response(responseBody, { status, headers: responseHeaders });
}
