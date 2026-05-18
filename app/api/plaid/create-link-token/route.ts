import { NextRequest, NextResponse } from 'next/server';
import { Configuration, PlaidApi, PlaidEnvironments } from 'plaid';

const configuration = new Configuration({
  basePath: PlaidEnvironments.sandbox,
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID!,
      'PLAID-SECRET': process.env.PLAID_SECRET!,
    },
  },
});

const plaidClient = new PlaidApi(configuration);

export async function POST(request: NextRequest) {
  try {
    const { user_id } = await request.json();

    const response = await plaidClient.linkTokenCreate({
      user: { client_user_id: user_id || 'user-123' },
      client_name: 'TaxEase AI',
      products: ['transactions'],
      country_codes: ['US'],
      language: 'en',
    });

    return NextResponse.json(response.data);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create link token' }, { status: 500 });
  }
}