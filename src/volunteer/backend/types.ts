export type Method = 'upi' | 'cash';
export type DonationStatus = 'recorded' | 'verified' | 'rejected' | 'partially_refunded' | 'refunded';

export interface Donation {
  id: string; no: string; donor_name: string | null; amount_paise: number; refunded_paise: number;
  method: Method; status: DonationStatus; reference: string | null; received_at: string; volunteer_code: string; campaign: string;
  /** Paid to the volunteer's permanent QR. */
  share_qr?: boolean;
}
export interface ShareQr { qr: { upi_text: string | null; created_at: string } | null; raised_paise: number; count: number; recent: Donation[] }
export interface Achievement { code: string; title: string; unlocked: boolean }
export interface Dashboard {
  me: { id: string; code: string; name: string; avatar_url: string | null; role: 'volunteer' | 'admin'; email: string; phone: string | null };
  campaign: { id: string; name: string; status: 'active' | 'paused' | 'ended'; target_paise: number; raised_paise: number };
  today: { date: string; raised_paise: number; target_paise: number | null };
  totals: { raised_paise: number; count: number };
  achievements: Achievement[];
  unread: number;
}
export interface Session {
  id: string; mode: 'open' | 'fixed'; amount_paise: number | null;
  status: 'creating' | 'active' | 'completed' | 'cancelled' | 'expired' | 'failed';
  expires_at: string | null; now: string; qr_image_url: string | null; donation: Donation | null;
}
export interface Rank { rank: number; name: string; avatar_url: string | null; raised_paise: number; you: boolean }
export interface Notice { id: string; kind: 'payment' | 'target' | 'achievement' | 'milestone' | 'announcement'; message: string; at: string; unread: boolean }

export type LiveEvent = { type: 'totals'; raised_paise?: number } | { type: 'session' } | { type: 'notification' } | { type: 'connected' }
  /** An emergency alert changed. */
  | { type: 'sos' };

export interface Backend {
  /** Database function as the signed-in volunteer. */
  rpc<T = any>(name: string, args?: Record<string, unknown>): Promise<T>;
  /** Payment backend (/api/volunteer...). */
  api<T = any>(path: string, body?: unknown): Promise<T>;
  subscribe(cb: (e: LiveEvent) => void): () => void;
  /** Administrators only: somebody's position changed. Carries no position. */
  subscribeLocations(cb: () => void): () => void;
  auth: {
    signedIn(): Promise<boolean>;
    signIn(email: string, password: string): Promise<void>;
    /** Leaves the page for Google and comes back signed in. In the Android app: the phone's account list, false if closed. */
    google(): Promise<void | false>;
    signOut(): Promise<void>;
    sendReset(email: string): Promise<void>;
    setPassword(password: string): Promise<void>;
    /** 'recovery' = the person opened a "forgot password" link. */
    onChange(cb: (state: 'in' | 'out' | 'recovery') => void): () => void;
  };
  /** Only in the demo build. */
  demo?: {
    accounts: { label: string; email: string }[];
    pay(sessionId: string, paise: number): Promise<void>;
    /** Somebody pays the permanent QR. */
    payShare(paise: number): Promise<void>;
    othersDonate(): Promise<void>;
  };
}

export class AppError extends Error {
  constructor(public code: string) { super(code); }
}

const TEXT: Record<string, string> = {
  offline: 'No internet connection. Please try again.',
  signed_out: 'Please sign in again.',
  bad_login: 'Wrong email or password. Please try again.',
  no_google_account: 'There is no Google account on this phone. Please use email and password.',
  google_failed: 'Google sign-in did not work. Please try again, or use email and password.',
  not_volunteer: 'This account is not active. Please contact the Mr Chikoo team.',
  not_admin: 'Only administrators can do this.',
  campaign_paused: 'The campaign is paused right now. Please try again later.',
  in_progress: 'Your QR code is being created. Please wait a moment.',
  too_many: 'Too many attempts. Please wait a few minutes.',
  bad_amount: 'Please enter a whole amount from ₹1 to ₹1,00,000.',
  bad_phone: 'Please enter a 10-digit Indian mobile number, or leave it empty.',
  phone_needed: 'Please enter your 10-digit mobile number.',
  payments_off: 'UPI collection is not switched on yet. Please contact your coordinator.',
  razorpay_down: 'The payment service is not answering. Please try again.',
  razorpay_refused: 'A QR code could not be created. Please contact your coordinator.',
  open_unavailable: 'Please ask the donor for an amount and enter it here.',
  weak_password: 'Please use at least 8 characters.',
  link_expired: 'This link has expired. Please ask for a new one.',
  bad_name: 'Name is missing.',
  bad_email: 'Email is not valid.',
  already_volunteer: 'Already a volunteer.',
  own_cash: 'Someone else must verify the cash you collected.',
  cash_changed: 'This list has changed. Please check it again.',
  unknown_volunteer: 'No volunteer with this ID.',
  already_counted: 'This payment is already counted.',
  not_yourself: 'You cannot deactivate your own account.',
  reason_needed: 'Please write a reason.',
  age_needed: 'Please choose your age first.',
  no_shift: 'Your shift has ended or sharing is off.',
  not_nearby: 'This person is no longer nearby.',
  alert_changed: 'This alert was already updated. Please look again.',
};
export const codeOf = (err: unknown) => (err instanceof AppError ? err.code : 'unknown');
export const errorText = (err: unknown) => TEXT[codeOf(err)] || 'Something went wrong. Please try again.';
export const KNOWN_CODES = new Set(Object.keys(TEXT).concat('not_found'));
