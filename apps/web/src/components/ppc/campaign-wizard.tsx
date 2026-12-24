/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';

interface KeywordInput {
  keywordText: string;
  matchType: 'EXACT' | 'PHRASE' | 'BROAD';
  bid: string;
}

interface CampaignWizardProps {
  onSuccess?: (campaignId: string) => void;
  onCancel?: () => void;
}

export function CampaignWizard({ onSuccess, onCancel }: CampaignWizardProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    campaignType: 'MANUAL_KEYWORD' as 'AUTO' | 'MANUAL_KEYWORD' | 'MANUAL_PRODUCT' | 'PORTFOLIO',
    targetingType: 'MANUAL' as 'AUTO' | 'MANUAL',
    dailyBudget: '',
    bidStrategy: 'DYNAMIC_DOWN' as 'DYNAMIC_DOWN' | 'DYNAMIC_UP' | 'FIXED',
    defaultBid: '',
    startDate: '',
    endDate: '',
  });

  const [keywords, setKeywords] = useState<KeywordInput[]>([
    { keywordText: '', matchType: 'EXACT', bid: '0.75' },
  ]);

  const updateForm = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const addKeyword = () => {
    setKeywords((prev) => [
      ...prev,
      { keywordText: '', matchType: 'EXACT', bid: '0.75' },
    ]);
  };

  const removeKeyword = (index: number) => {
    setKeywords((prev) => prev.filter((_, i) => i !== index));
  };

  const updateKeyword = (index: number, field: string, value: any) => {
    setKeywords((prev) =>
      prev.map((kw, i) => (i === index ? { ...kw, [field]: value } : kw)),
    );
  };

  const validateStep1 = () => {
    if (!formData.name.trim()) {
      setError('Campaign name is required');
      return false;
    }
    if (!formData.dailyBudget || parseFloat(formData.dailyBudget) <= 0) {
      setError('Daily budget must be greater than 0');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ppc/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          dailyBudget: parseFloat(formData.dailyBudget),
          defaultBid: formData.defaultBid ? parseFloat(formData.defaultBid) : undefined,
          keywords: formData.campaignType === 'MANUAL_KEYWORD' ? keywords.filter(k => k.keywordText.trim()) : [],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create campaign');
      }

      onSuccess?.(data.campaign.id);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold">Create PPC Campaign</h2>
          <span className="text-sm text-gray-500">Step {step} of 3</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded">
          {error}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Campaign Basics</h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Campaign Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => updateForm('name', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Product Launch - Auto Campaign"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Campaign Type *
            </label>
            <select
              value={formData.campaignType}
              onChange={(e) => {
                const type = e.target.value as typeof formData.campaignType;
                updateForm('campaignType', type);
                updateForm('targetingType', type === 'AUTO' ? 'AUTO' : 'MANUAL');
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="AUTO">Automatic Targeting</option>
              <option value="MANUAL_KEYWORD">Manual - Keywords</option>
              <option value="MANUAL_PRODUCT">Manual - Products</option>
              <option value="PORTFOLIO">Portfolio</option>
            </select>
            <p className="mt-1 text-sm text-gray-500">
              Auto campaigns let Amazon match your ads to relevant searches. Manual campaigns give you full control.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Daily Budget ($) *
            </label>
            <input
              type="number"
              value={formData.dailyBudget}
              onChange={(e) => updateForm('dailyBudget', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              placeholder="10.00"
              min="1"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bid Strategy
            </label>
            <select
              value={formData.bidStrategy}
              onChange={(e) => updateForm('bidStrategy', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="DYNAMIC_DOWN">Dynamic Bids - Down Only</option>
              <option value="DYNAMIC_UP">Dynamic Bids - Up and Down</option>
              <option value="FIXED">Fixed Bids</option>
            </select>
            <p className="mt-1 text-sm text-gray-500">
              Down only: Amazon lowers bids for unlikely conversions. Up and down: Amazon can increase bids up to 100%.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Default Bid ($)
            </label>
            <input
              type="number"
              value={formData.defaultBid}
              onChange={(e) => updateForm('defaultBid', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              placeholder="0.75"
              min="0.01"
              step="0.01"
            />
          </div>

          <div className="flex justify-between pt-4">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => validateStep1() && setStep(2)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {step === 2 && formData.campaignType === 'MANUAL_KEYWORD' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Add Keywords</h3>
          <p className="text-sm text-gray-500">
            Add keywords you want to target. You can add more later.
          </p>

          {keywords.map((keyword, index) => (
            <div key={index} className="flex gap-2 items-start">
              <input
                type="text"
                value={keyword.keywordText}
                onChange={(e) => updateKeyword(index, 'keywordText', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="Keyword (e.g., water bottle)"
              />
              <select
                value={keyword.matchType}
                onChange={(e) => updateKeyword(index, 'matchType', e.target.value as any)}
                className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="EXACT">Exact</option>
                <option value="PHRASE">Phrase</option>
                <option value="BROAD">Broad</option>
              </select>
              <input
                type="number"
                value={keyword.bid}
                onChange={(e) => updateKeyword(index, 'bid', e.target.value)}
                className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="Bid"
                min="0.01"
                step="0.01"
              />
              {keywords.length > 1 && (
                <button
                  onClick={() => removeKeyword(index)}
                  className="p-2 text-red-600 hover:text-red-800"
                >
                  ✕
                </button>
              )}
            </div>
          ))}

          <button
            onClick={addKeyword}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            + Add another keyword
          </button>

          <div className="flex justify-between pt-4">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => setStep(3)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {step === 2 && formData.campaignType !== 'MANUAL_KEYWORD' && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Review Settings</h3>
          <p className="text-sm text-gray-500">
            {formData.campaignType === 'AUTO' 
              ? 'Amazon will automatically target relevant searches based on your product listings.'
              : 'You can add targets later from the campaign dashboard.'}
          </p>

          <div className="bg-gray-50 p-4 rounded-md">
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Campaign Name</dt>
                <dd className="text-sm font-medium">{formData.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Campaign Type</dt>
                <dd className="text-sm font-medium">{formData.campaignType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Daily Budget</dt>
                <dd className="text-sm font-medium">${formData.dailyBudget}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Bid Strategy</dt>
                <dd className="text-sm font-medium">{formData.bidStrategy.replace('_', ' ')}</dd>
              </div>
              {formData.defaultBid && (
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Default Bid</dt>
                  <dd className="text-sm font-medium">${formData.defaultBid}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="flex justify-between pt-4">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Campaign'}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Review & Create</h3>

          <div className="bg-gray-50 p-4 rounded-md">
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Campaign Name</dt>
                <dd className="text-sm font-medium">{formData.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Campaign Type</dt>
                <dd className="text-sm font-medium">{formData.campaignType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-gray-500">Daily Budget</dt>
                <dd className="text-sm font-medium">${formData.dailyBudget}</dd>
              </div>
              {keywords.filter(k => k.keywordText.trim()).length > 0 && (
                <div className="flex justify-between">
                  <dt className="text-sm text-gray-500">Keywords</dt>
                  <dd className="text-sm font-medium">
                    {keywords.filter(k => k.keywordText.trim()).length} keywords
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="flex justify-between pt-4">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Launch Campaign'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
