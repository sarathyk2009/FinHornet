export type PendingCheckoutPlan = 'monthly_349' | null;

export const PENDING_CHECKOUT_STORAGE_KEY = 'finhornet_pending_checkout_plan';

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function getPendingCheckoutPrice(plan: PendingCheckoutPlan): number | null {
  if (plan === 'monthly_349') return 349;
  return null;
}

export function readPendingCheckoutPlan(storage?: StorageLike | null): PendingCheckoutPlan {
  const store =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
      ? window.sessionStorage
      : null;

  if (!store) return null;
  try {
    const raw = store.getItem(PENDING_CHECKOUT_STORAGE_KEY);
    return raw === 'monthly_349' ? 'monthly_349' : null;
  } catch {
    return null;
  }
}

export function writePendingCheckoutPlan(
  plan: PendingCheckoutPlan,
  storage?: StorageLike | null
): void {
  const store =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
      ? window.sessionStorage
      : null;

  if (!store) return;
  try {
    if (plan) {
      store.setItem(PENDING_CHECKOUT_STORAGE_KEY, plan);
    } else {
      store.removeItem(PENDING_CHECKOUT_STORAGE_KEY);
    }
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function resolveCheckoutAction(params: {
  isAuthenticated: boolean;
  isGuest: boolean;
  requestedPlan: PendingCheckoutPlan;
}):
  | { action: 'redirect_to_auth'; pendingPlan: PendingCheckoutPlan }
  | { action: 'open_checkout'; overrideMonthlyPrice: number | null } {
  if (!params.isAuthenticated || params.isGuest) {
    return {
      action: 'redirect_to_auth',
      pendingPlan: params.requestedPlan || 'monthly_349',
    };
  }

  return {
    action: 'open_checkout',
    overrideMonthlyPrice: getPendingCheckoutPrice(params.requestedPlan),
  };
}

export function resolvePostLoginCheckout(params: {
  pendingPlan: PendingCheckoutPlan;
  assignedRole: 'admin' | 'user';
}): { shouldOpenCheckout: boolean; overrideMonthlyPrice: number | null } {
  if (params.assignedRole === 'admin') {
    return { shouldOpenCheckout: false, overrideMonthlyPrice: null };
  }

  const price = getPendingCheckoutPrice(params.pendingPlan);
  if (price !== null) {
    return { shouldOpenCheckout: true, overrideMonthlyPrice: price };
  }

  return { shouldOpenCheckout: false, overrideMonthlyPrice: null };
}
