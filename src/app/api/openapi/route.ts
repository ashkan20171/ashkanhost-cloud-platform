import { NextResponse } from 'next/server';

export const dynamic = 'force-static';

const spec = {
  openapi: '3.0.3',
  info: {
    title: 'AshkanHost Developer API',
    version: '0.52.0',
    description: 'Provider-neutral API surface for AshkanHost developer integrations.'
  },
  servers: [{ url: '/api/v1' }],
  security: [{ bearerAuth: [] }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'AshkanHost API Key' }
    }
  },
  paths: {
    '/developer/me': {
      get: {
        summary: 'Get authenticated developer identity',
        description: 'Returns the account and API key context for the supplied Bearer API key.',
        responses: {
          '200': { description: 'Authenticated developer context' },
          '401': { description: 'Invalid API key' },
          '403': { description: 'Missing required scope' },
          '429': { description: 'Rate limit exceeded' }
        }
      }
    },
    '/developer/usage': {
      get: {
        summary: 'Get API usage analytics',
        description: 'Returns usage aggregates for the currently authenticated web session.',
        security: [],
        responses: { '200': { description: 'Usage summary' }, '401': { description: 'Authentication required' } }
      }
    },
    '/customer/api-keys': {
      get: {
        summary: 'List API keys',
        security: [],
        responses: { '200': { description: 'API keys for the current account' }, '401': { description: 'Authentication required' } }
      },
      post: {
        summary: 'Create API key',
        security: [],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name'], properties: { name: { type: 'string' }, scopes: { type: 'array', items: { type: 'string', enum: ['read', 'write'] } }, expiresAt: { type: 'string', format: 'date-time', nullable: true } } } } } },
        responses: { '201': { description: 'API key created; secret is returned once' }, '400': { description: 'Invalid input' } }
      },
      delete: {
        summary: 'Revoke API key',
        security: [],
        responses: { '200': { description: 'API key revoked' } }
      }
    }
  }
};

export async function GET() {
  return NextResponse.json(spec, { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=3600' } });
}
