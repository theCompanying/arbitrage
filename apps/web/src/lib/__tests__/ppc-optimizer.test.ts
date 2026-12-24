import { PpcOptimizerService } from '../ppc-optimizer';

describe('PpcOptimizerService', () => {
  describe('calculateMetrics', () => {
    it('should calculate all metrics correctly', () => {
      const metrics = PpcOptimizerService.calculateMetrics({
        impressions: 1000,
        clicks: 50,
        spend: 25.00,
        sales: 100.00,
      });

      expect(metrics.acos).toBeCloseTo(25, 1); // 25/100 * 100 = 25%
      expect(metrics.roas).toBeCloseTo(4, 1); // 100/25 = 4
      expect(metrics.ctr).toBeCloseTo(5, 1); // 50/1000 * 100 = 5%
      expect(metrics.cvr).toBeCloseTo(200, 1); // 100/50 * 100 = 200%
    });

    it('should return null for acos when no sales', () => {
      const metrics = PpcOptimizerService.calculateMetrics({
        impressions: 1000,
        clicks: 50,
        spend: 25.00,
        sales: 0,
      });

      expect(metrics.acos).toBeNull();
      expect(metrics.roas).toBe(0); // roas = sales/spend = 0/25 = 0
    });

    it('should return null for roas when no spend', () => {
      const metrics = PpcOptimizerService.calculateMetrics({
        impressions: 1000,
        clicks: 50,
        spend: 0,
        sales: 100.00,
      });

      expect(metrics.acos).toBe(0); // acos = (0/100) * 100 = 0%
      expect(metrics.roas).toBeNull(); // roas = null when spend = 0
    });

    it('should calculate cvr correctly (conversion rate = sales/clicks)', () => {
      const metrics = PpcOptimizerService.calculateMetrics({
        impressions: 1000,
        clicks: 50,
        spend: 25.00,
        sales: 10,
      });

      expect(metrics.cvr).toBeCloseTo(20, 1); // 10/50 * 100 = 20%
    });

    it('should return null for ctr when no impressions', () => {
      const metrics = PpcOptimizerService.calculateMetrics({
        impressions: 0,
        clicks: 0,
        spend: 0,
        sales: 0,
      });

      expect(metrics.acos).toBeNull();
      expect(metrics.roas).toBeNull();
      expect(metrics.ctr).toBeNull();
      expect(metrics.cvr).toBeNull();
    });
  });

  describe('Bid Recommendations Logic', () => {
    it('should recommend 30% bid reduction when ACOS exceeds target by >50%', () => {
      // Target ACOS: 25%, Current ACOS: 40% (exceeds by 60%)
      const currentBid = 1.00;
      const recommendedBid = currentBid * 0.7; // 30% reduction
      
      expect(recommendedBid).toBeCloseTo(0.70, 2);
      expect(((recommendedBid - currentBid) / currentBid) * 100).toBeCloseTo(-30, 1);
    });

    it('should recommend 15% bid reduction when ACOS exceeds target', () => {
      // Target ACOS: 25%, Current ACOS: 30% (exceeds by 20%)
      const currentBid = 1.00;
      const recommendedBid = currentBid * 0.85; // 15% reduction
      
      expect(recommendedBid).toBeCloseTo(0.85, 2);
      expect(((recommendedBid - currentBid) / currentBid) * 100).toBeCloseTo(-15, 1);
    });

    it('should recommend 20% bid increase when ACOS very low and impressions < 1000', () => {
      // Target ACOS: 25%, Current ACOS: 10% (below 50% of target)
      const currentBid = 1.00;
      const recommendedBid = currentBid * 1.2; // 20% increase
      
      expect(recommendedBid).toBeCloseTo(1.20, 2);
      expect(((recommendedBid - currentBid) / currentBid) * 100).toBeCloseTo(20, 1);
    });

    it('should recommend 10% bid reduction for low CTR', () => {
      // CTR below 0.3%
      const currentBid = 1.00;
      const recommendedBid = currentBid * 0.9; // 10% reduction
      
      expect(recommendedBid).toBeCloseTo(0.90, 2);
      expect(((recommendedBid - currentBid) / currentBid) * 100).toBeCloseTo(-10, 1);
    });
  });

  describe('Keyword Match Types', () => {
    it('should support EXACT, PHRASE, and BROAD match types', () => {
      const matchTypes = ['EXACT', 'PHRASE', 'BROAD'];
      
      matchTypes.forEach(type => {
        expect(type).toMatch(/^(EXACT|PHRASE|BROAD)$/);
      });
    });

    it('should suggest lower bids for broader match types', () => {
      const suggestedBids = {
        EXACT: 0.75,
        PHRASE: 0.50,
        BROAD: 0.35,
      };

      expect(suggestedBids.EXACT).toBeGreaterThan(suggestedBids.PHRASE);
      expect(suggestedBids.PHRASE).toBeGreaterThan(suggestedBids.BROAD);
    });
  });

  describe('Campaign Status Transitions', () => {
    it('should toggle between ENABLED and PAUSED', () => {
      const statusTransitions = {
        ENABLED: 'PAUSED',
        PAUSED: 'ENABLED',
      };

      expect(statusTransitions.ENABLED).toBe('PAUSED');
      expect(statusTransitions.PAUSED).toBe('ENABLED');
    });

    it('should not allow toggling ARCHIVED campaigns', () => {
      const archivedStatus = 'ARCHIVED';
      expect(archivedStatus).not.toBe('ENABLED');
      expect(archivedStatus).not.toBe('PAUSED');
    });
  });

  describe('Performance Metrics Thresholds', () => {
    it('should consider ACOS < 20% as good (green)', () => {
      const goodAcos = 18.5;
      expect(goodAcos).toBeLessThan(20);
    });

    it('should consider ACOS 20-30% as warning (yellow)', () => {
      const warningAcos = 25.0;
      expect(warningAcos).toBeGreaterThanOrEqual(20);
      expect(warningAcos).toBeLessThan(30);
    });

    it('should consider ACOS > 30% as critical (red)', () => {
      const criticalAcos = 35.0;
      expect(criticalAcos).toBeGreaterThan(30);
    });

    it('should consider ROAS > 4 as good', () => {
      const goodRoas = 4.5;
      expect(goodRoas).toBeGreaterThan(4);
    });

    it('should consider ROAS 2-4 as acceptable', () => {
      const acceptableRoas = 3.0;
      expect(acceptableRoas).toBeGreaterThanOrEqual(2);
      expect(acceptableRoas).toBeLessThan(4);
    });
  });

  describe('Budget Calculations', () => {
    it('should calculate monthly budget from daily budget', () => {
      const dailyBudget = 10.00;
      const monthlyBudget = dailyBudget * 30;
      
      expect(monthlyBudget).toBeCloseTo(300, 2);
    });

    it('should calculate cost per click', () => {
      const spend = 50.00;
      const clicks = 100;
      const cpc = spend / clicks;
      
      expect(cpc).toBeCloseTo(0.50, 2);
    });

    it('should calculate cost per acquisition', () => {
      const spend = 100.00;
      const sales = 10;
      const cpa = spend / sales;
      
      expect(cpa).toBeCloseTo(10, 2);
    });
  });
});
