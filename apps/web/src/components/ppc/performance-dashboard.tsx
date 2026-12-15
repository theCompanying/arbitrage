/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React from 'react';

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
  keywords?: any[];
  performanceLogs?: any[];
  _count?: { keywords: number };
}

interface PerformanceDashboardProps {
  campaigns: Campaign[];
  onToggleCampaign?: (campaignId: string) => void;
  onViewCampaign?: (campaignId: string) => void;
}

export function PerformanceDashboard({ campaigns, onToggleCampaign, onViewCampaign }: PerformanceDashboardProps) {
  const aggregateMetrics = campaigns.reduce(
    (acc, campaign) => ({
      impressions: acc.impressions + campaign.impressions,
      clicks: acc.clicks + campaign.clicks,
      spend: acc.spend + campaign.spend,
      sales: acc.sales + campaign.sales,
    }),
    { impressions: 0, clicks: 0, spend: 0, sales: 0 },
  );

  const totalAcos = aggregateMetrics.sales > 0
    ? (aggregateMetrics.spend / aggregateMetrics.sales) * 100
    : null;
  const totalRoas = aggregateMetrics.spend > 0
    ? aggregateMetrics.sales / aggregateMetrics.spend
    : null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ENABLED':
        return 'bg-green-100 text-green-800';
      case 'PAUSED':
        return 'bg-yellow-100 text-yellow-800';
      case 'ARCHIVED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: string) => {
    return type.replace(/_/g, ' ').toLowerCase();
  };

  return (
    <div className="space-y-6">
      {/* Aggregate Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <dt className="text-sm font-medium text-gray-500">Total Spend</dt>
          <dd className="mt-1 text-2xl font-semibold">${aggregateMetrics.spend.toFixed(2)}</dd>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <dt className="text-sm font-medium text-gray-500">Total Sales</dt>
          <dd className="mt-1 text-2xl font-semibold">${aggregateMetrics.sales.toFixed(2)}</dd>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <dt className="text-sm font-medium text-gray-500">ACOS</dt>
          <dd className={`mt-1 text-2xl font-semibold ${
            totalAcos === null ? 'text-gray-400' :
            totalAcos < 20 ? 'text-green-600' :
            totalAcos < 30 ? 'text-yellow-600' : 'text-red-600'
          }`}>
            {totalAcos !== null ? `${totalAcos.toFixed(1)}%` : 'N/A'}
          </dd>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <dt className="text-sm font-medium text-gray-500">ROAS</dt>
          <dd className={`mt-1 text-2xl font-semibold ${
            totalRoas === null ? 'text-gray-400' :
            totalRoas > 4 ? 'text-green-600' :
            totalRoas > 2 ? 'text-yellow-600' : 'text-red-600'
          }`}>
            {totalRoas !== null ? `${totalRoas.toFixed(2)}x` : 'N/A'}
          </dd>
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-4 py-5 border-b border-gray-200">
          <h3 className="text-lg font-medium">Campaigns</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Campaign
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Budget
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Spend
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sales
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ACOS
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ROAS
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  CTR
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Keywords
                </th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {campaigns.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-8 text-center text-gray-500">
                    No campaigns yet. Create your first campaign to get started.
                  </td>
                </tr>
              ) : (
                campaigns.map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{campaign.name}</div>
                      <div className="text-sm text-gray-500">{getTypeLabel(campaign.campaignType)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(campaign.status)}`}>
                        {campaign.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${campaign.dailyBudget.toFixed(2)}/day
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                      ${campaign.spend.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                      ${campaign.sales.toFixed(2)}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm text-right ${
                      campaign.acos === null ? 'text-gray-400' :
                      campaign.acos < 20 ? 'text-green-600' :
                      campaign.acos < 30 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {campaign.acos !== null ? `${campaign.acos.toFixed(1)}%` : 'N/A'}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm text-right ${
                      campaign.roas === null ? 'text-gray-400' :
                      campaign.roas > 4 ? 'text-green-600' :
                      campaign.roas > 2 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {campaign.roas !== null ? `${campaign.roas.toFixed(2)}x` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                      {campaign.ctr !== null ? `${campaign.ctr.toFixed(2)}%` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                      {campaign._count?.keywords || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => onViewCampaign?.(campaign.id)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        View
                      </button>
                      <button
                        onClick={() => onToggleCampaign?.(campaign.id)}
                        className={
                          campaign.status === 'ENABLED'
                            ? 'text-yellow-600 hover:text-yellow-900'
                            : 'text-green-600 hover:text-green-900'
                        }
                      >
                        {campaign.status === 'ENABLED' ? 'Pause' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
