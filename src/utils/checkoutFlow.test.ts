import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PENDING_CHECKOUT_STORAGE_KEY,
  readPendingCheckoutPlan,
  writePendingCheckoutPlan,
  resolveCheckoutAction,
  resolvePostLoginCheckout,
} from './checkoutFlow.ts';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

test('resolveCheckoutAction redirects unauthenticated guest to auth with monthly_349 pending plan', () => {
  const decision = resolveCheckoutAction({
    isAuthenticated: false,
    isGuest: true,
    requestedPlan: 'monthly_349',
  });
  assert.deepEqual(decision, {
    action: 'redirect_to_auth',
    pendingPlan: 'monthly_349',
  });
});

test('resolveCheckoutAction opens checkout directly for authenticated candidates', () => {
  const decision = resolveCheckoutAction({
    isAuthenticated: true,
    isGuest: false,
    requestedPlan: 'monthly_349',
  });
  assert.deepEqual(decision, {
    action: 'open_checkout',
    overrideMonthlyPrice: 349,
  });
});

test('resolvePostLoginCheckout opens ₹349 checkout automatically for candidate with pending monthly_349', () => {
  assert.deepEqual(
    resolvePostLoginCheckout({ pendingPlan: 'monthly_349', assignedRole: 'user' }),
    { shouldOpenCheckout: true, overrideMonthlyPrice: 349 }
  );
  assert.deepEqual(
    resolvePostLoginCheckout({ pendingPlan: null, assignedRole: 'user' }),
    { shouldOpenCheckout: false, overrideMonthlyPrice: null }
  );
  assert.deepEqual(
    resolvePostLoginCheckout({ pendingPlan: 'monthly_349', assignedRole: 'admin' }),
    { shouldOpenCheckout: false, overrideMonthlyPrice: null }
  );
});

test('writePendingCheckoutPlan and readPendingCheckoutPlan persist and clear session state', () => {
  const mem = createMemoryStorage();
  assert.equal(readPendingCheckoutPlan(mem), null);

  writePendingCheckoutPlan('monthly_349', mem);
  assert.equal(mem.getItem(PENDING_CHECKOUT_STORAGE_KEY), 'monthly_349');
  assert.equal(readPendingCheckoutPlan(mem), 'monthly_349');

  writePendingCheckoutPlan(null, mem);
  assert.equal(readPendingCheckoutPlan(mem), null);
});
