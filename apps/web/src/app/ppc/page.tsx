'use client';

import React, { useState, useEffect } from 'react';
import { CampaignWizard } from '@/components/ppc/campaign-wizard';
import { PerformanceDashboard } from '@/components/ppc/performance-dashboard';

interface Campaign {
  id: string;
  name: string;
  campaignType: string;
  status: string;
  dailyBudget: number;
  impressions: number;
  clicks: number;
  spend: number;
  sales: number;
  acos: number | null;
  roas: number | null;
  ctr: number | null;
  cvr: number | null;
  _count?: { keywords: number };
}

export default function PpcPage() {
  const [showWizard, setShowWizard] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCampaigns = async () => {
    try {
      const response = await fetch('/api/ppc/campaigns?includeKeywords=true');
      const data = await response.json();
      if (response.ok) {
        setCampaigns(data.campaigns);
      } else {
        setError(data.error || 'Failed to fetch campaigns');
      }
    } catch (err) {
      setError('Failed to fetch campaigns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleToggleCampaign = async (campaignId: string) => {
    try {
      const response = await fetch(`/api/ppc/campaigns/${campaignId}/toggle`, {
        method: 'POST',
      });
      const data = await response.json();
      if (response.ok) {
        setCampaigns((prev) =>
          prev.map((c) =>
            c.id === campaignId
              ? { ...c, status: data.campaign.status }
              : c,
          ),
        );
      }
    } catch (err) {
      console.error('Failed to toggle campaign:', err);
    }
  };

  const handleViewCampaign = (campaignId: string) => {
    // Navigate to campaign detail page (to be implemented)
    console.log('View campaign:', campaignId);
  };

  if (showWizard) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 px-4">
          <button
            onClick={() => setShowWizard(false)}
            className="mb-4 text-blue-600 hover:text-blue-800"
          >
            ← Back to Dashboard
          </button>
          <CampaignWizard
            onSuccess={() => {
              setShowWizard(false);
              fetchCampaigns();
            }}
            onCancel={() => setShowWizard(false)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">PPC Campaign Manager</h1>
          <button
            onClick={() => setShowWizard(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            + New Campaign
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <PerformanceDashboard
            campaigns={campaigns}
            onToggleCampaign={handleToggleCampaign}
            onViewCampaign={handleViewCampaign}
          />
        )}
      </div>
    </div>
  );
}
