'use client';

import { useState, useEffect } from 'react';
import { usePlaidLink } from 'react-plaid-link';

export default function PlaidPage() {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [connectedBanks, setConnectedBanks] = useState<any[]>([]);

  // Fetch already connected banks
  const fetchBanks = async () => {
    const res = await fetch('/api/plaid/get-items');
    if (res.ok) {
      const data = await res.json();
      setConnectedBanks(data);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  const getLinkToken = async () => {
    const res = await fetch('/api/plaid/create-link-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: 'user-123' }),
    });
    const data = await res.json();
    if (data.link_token) setLinkToken(data.link_token);
  };

  const { open, ready } = usePlaidLink({
    token: linkToken!,
    onSuccess: async (public_token, metadata) => {
      const exchangeRes = await fetch('/api/plaid/exchange-public-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ public_token }),
      });
      const { access_token, item_id } = await exchangeRes.json();

      await fetch('/api/plaid/save-item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_id,
          access_token,
          institution_name: metadata.institution?.name || 'Unknown Bank'
        }),
      });

      alert('✅ Bank connected and saved!');
      fetchBanks(); // refresh list
    },
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Bank Connections</h1>

        <button
          onClick={getLinkToken}
          className="bg-[#00d4aa] hover:bg-white text-black px-8 py-4 rounded-3xl text-xl font-semibold mb-8"
        >
          + Connect New Bank
        </button>

        {linkToken && ready && (
          <button onClick={() => open()} className="bg-white text-black px-8 py-4 rounded-3xl text-xl font-semibold mb-8">
            Open Plaid
          </button>
        )}

        <h2 className="text-2xl mb-4">Connected Banks</h2>
        {connectedBanks.length === 0 ? (
          <p className="text-zinc-400">No banks connected yet.</p>
        ) : (
          <div className="space-y-4">
            {connectedBanks.map((bank) => (
              <div key={bank.id} className="bg-zinc-900 p-6 rounded-3xl">
                <p className="font-semibold">{bank.institution_name}</p>
                <p className="text-sm text-zinc-400">Item ID: {bank.item_id}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}