export interface ShiftInfo {
  now: string;
  /** What the person said about their age. null = not asked yet. */
  adult: boolean | null;
  may_share: boolean;
  may_meet: boolean;
  alerts: boolean;
  shift: { id: string; started_at: string; expires_at: string; location: boolean; nearby: boolean } | null;
}
export interface NearPerson { id: string; name: string; avatar_url: string | null; metres: number }
export interface Nearby {
  state: 'no_shift' | 'location_off' | 'nearby_off' | 'not_approved' | 'no_position' | 'weak_gps' | 'ok';
  people: NearPerson[];
}
export interface Spot { lat: number; lng: number; accuracy: number; at: string }
export interface NearbyMapData { now: string; metres: number; person: Spot & { id: string; name: string }; me: Spot }

export type SosStatus = 'sent' | 'acknowledged' | 'in_progress' | 'resolved' | 'cancelled';
export interface Sos { id: string; status: SosStatus; created_at: string; now: string; acknowledged_at: string | null; admin: string | null; location_at: string | null }
export const sosOpen = (status: SosStatus) => status === 'sent' || status === 'acknowledged' || status === 'in_progress';

export interface SupportContact {
  id: string; name: string; designation: string; phone: string; avatar_url: string | null; availability: string | null;
  role: 'primary' | 'backup' | null; active?: boolean;
}

export interface AdminAlert {
  id: string; status: SosStatus; open: boolean; mine: boolean; created_at: string; acknowledged_at: string | null; resolved_at: string | null; cancelled_at: string | null;
  lat: number | null; lng: number | null; accuracy: number | null; location_at: string | null;
  name: string; code: string; phone: string | null; admin: string | null;
  events: { type: string; by: string | null; detail: string | null; at: string }[];
}
export interface AdminSos { now: string; alerts: AdminAlert[]; devices: { primary: number; backup: number; mine: { endpoint: string; backup: boolean }[] } }

export interface MapPerson {
  id: string; code: string; name: string; phone: string | null; started_at: string | null; on_shift: boolean; sharing: boolean;
  lat: number | null; lng: number | null; accuracy: number | null; at: string | null; sos: boolean; today_paise: number;
}
export interface AdminMapData {
  now: string; volunteers: number; people: MapPerson[];
  approvals: { id: string; code: string; name: string; phone: string | null; adult: boolean; approved: boolean }[];
}
