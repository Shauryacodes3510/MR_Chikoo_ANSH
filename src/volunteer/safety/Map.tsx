// The only file that loads Leaflet. Always import it with lazy().
import { useEffect, useRef } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { cx } from '../ui';

const TILES = import.meta.env.VITE_VOLUNTEER_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

export type PinColor = 'brand' | 'orange' | 'grey' | 'red' | 'me';
export interface Pin { id: string; lat: number; lng: number; label: string; text: string; color: PinColor; accuracy?: number | null }
const COLOR: Record<PinColor, string> = { brand: '#6d18cc', orange: '#b45309', grey: '#6b7280', red: '#b3261e', me: '#1d4ed8' };
const RANK: PinColor[] = ['red', 'brand', 'orange', 'grey', 'me'];
const NEAR_PX = 42;

const icon = (text: string, color: PinColor, big: boolean) => {
  const size = color === 'me' ? 22 : big ? 48 : 42;
  const dot = document.createElement('span');
  dot.className = cx('volunteer-pin', color === 'red' && 'volunteer-pin-sos');
  dot.style.background = COLOR[color];
  dot.textContent = color === 'me' ? '' : text;
  return L.divIcon({ html: dot, className: '', iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
};

/** `focus`: change it to move the map so that every pin is visible. `cluster`: pins that would overlap become one with a number. */
export default function MapView({ pins, focus, cluster, onPick, className }:
  { pins: Pin[]; focus: string | number; cluster?: boolean; onPick?: (id: string) => void; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const latest = useRef({ pins, cluster, onPick });
  latest.current = { pins, cluster, onPick };

  const draw = useRef(() => {
    const m = map.current;
    if (!m || !layer.current) return;
    const { pins: all, cluster: group, onPick: pick } = latest.current;
    layer.current.clearLayers();
    const groups: { x: number; y: number; pins: Pin[] }[] = [];
    for (const p of all) {
      const at = m.latLngToLayerPoint([p.lat, p.lng]);
      const near = group && m.getZoom() < m.getMaxZoom() ? groups.find((g) => Math.hypot(g.x - at.x, g.y - at.y) < NEAR_PX) : undefined;
      if (near) near.pins.push(p); else groups.push({ x: at.x, y: at.y, pins: [p] });
    }
    for (const { pins: g } of groups) {
      const [p] = g;
      if (g.length > 1) {
        const color = RANK.find((c) => g.some((x) => x.color === c))!;
        L.marker([p.lat, p.lng], { icon: icon(String(g.length), color, true), title: `${g.length} volunteers here`, alt: `${g.length} volunteers here` })
          .on('click', () => m.fitBounds(L.latLngBounds(g.map((x) => [x.lat, x.lng])), { padding: [60, 60], maxZoom: m.getMaxZoom() })).addTo(layer.current);
        continue;
      }
      if (p.accuracy) L.circle([p.lat, p.lng], { radius: p.accuracy, color: COLOR[p.color], weight: 1, opacity: 0.5, fillOpacity: 0.09, interactive: false }).addTo(layer.current);
      L.marker([p.lat, p.lng], { icon: icon(p.text, p.color, false), title: p.label, alt: p.label, keyboard: !!pick, interactive: !!pick, zIndexOffset: p.color === 'red' ? 1000 : 0 })
        .on('click', () => pick?.(p.id)).addTo(layer.current);
    }
  });

  useEffect(() => {
    const m = L.map(box.current!, { zoomControl: false, attributionControl: true, maxZoom: 19 }).setView([20.6, 78.9], 4);
    L.control.zoom({ position: 'topright' }).addTo(m);
    m.attributionControl.setPrefix(false);
    L.tileLayer(TILES, { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors' }).addTo(m);
    map.current = m;
    layer.current = L.layerGroup().addTo(m);
    m.on('zoomend', () => draw.current());
    const size = new ResizeObserver(() => m.invalidateSize());
    size.observe(box.current!);
    return () => { size.disconnect(); m.remove(); map.current = null; layer.current = null; };
  }, []);
  useEffect(() => { draw.current(); }, [pins, cluster]);
  const none = pins.length === 0;
  useEffect(() => {
    const all = latest.current.pins;
    if (all.length) map.current?.fitBounds(L.latLngBounds(all.map((p) => [p.lat, p.lng])), { padding: [56, 56], maxZoom: 17, animate: false });
    draw.current();
  }, [focus, none]);

  // isolate: Leaflet uses large z-index values that would cover our sheets.
  return <div ref={box} role="region" aria-label="Map" className={cx('isolate bg-lav', className)} />;
}
