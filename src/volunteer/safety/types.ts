export interface ShiftInfo {
  now: string;
  /** What the person said about their age. null = not asked yet. */
  adult: boolean | null;
  may_share: boolean;
  may_meet: boolean;
  alerts: boolean;
  /** The shift is on, until the person ends it. */
  on: boolean;
  since: string | null;
  nearby: boolean;
  /** The campaign is paused: nothing is sent. */
  paused: boolean;
}
export interface NearPerson { id: string; name: string; avatar_url: string | null; metres: number; at?: string }
export interface Nearby {
  state: 'location_off' | 'nearby_off' | 'not_approved' | 'no_position' | 'weak_gps' | 'ok';
  people: NearPerson[];
}
export interface Spot { lat: number; lng: number; accuracy: number; at: string }
export interface NearbyMapData { now: string; metres: number; person: Spot & { id: string; name: string }; me: Spot }

export interface SupportContact {
  id: string; name: string; designation: string; phone: string; avatar_url: string | null; availability: string | null;
  role: 'primary' | 'backup' | null; active?: boolean;
}

export interface MapPerson {
  id: string; code: string; name: string; phone: string | null; since: string | null;
  lat: number | null; lng: number | null; accuracy: number | null; at: string | null; today_paise: number;
}
export interface AdminMapData {
  now: string; volunteers: number; people: MapPerson[];
  approvals: { id: string; code: string; name: string; phone: string | null; adult: boolean; approved: boolean }[];
}
