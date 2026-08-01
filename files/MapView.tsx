'use client';

// ============================================================================
// MapView.tsx — Shared Leaflet map component for all three personas
// (citizen / engineer / admin), toggled via the `role` prop.
//
// Setup:
//   npm i leaflet @supabase/supabase-js
//   npm i -D @types/leaflet
//   import "leaflet/dist/leaflet.css" once in app/layout.tsx
//
// Renders pipe_segments as color-coded polylines (by fri_bucket) and
// citizen_reports as live-updating markers via Supabase Realtime.
// ============================================================================

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { createClient } from '@supabase/supabase-js';
import { friColor } from './friEngine';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Uralsk city-center coordinates
const URALSK_CENTER: [number, number] = [51.2333, 51.3667];
const DEFAULT_ZOOM = 13;

type Role = 'citizen' | 'engineer' | 'admin';

interface PipeSegment {
  id: string;
  geom: { type: 'LineString'; coordinates: [number, number][] };
  fri_score: number | null;
  fri_bucket: 'critical' | 'elevated' | 'stable' | null;
  material: string;
  diameter_mm: number;
}

interface CitizenReport {
  id: string;
  lat: number;
  lng: number;
  category: string;
  description: string | null;
  status: string;
  created_at: string;
}

interface MapViewProps {
  role: Role;
  onMapClick?: (lat: number, lng: number) => void; // citizen tap-to-report
}

export default function MapView({ role, onMapClick }: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const pipeLayerRef = useRef<L.LayerGroup | null>(null);
  const reportLayerRef = useRef<L.LayerGroup | null>(null);
  const floodLayerRef = useRef<L.LayerGroup | null>(null);
  const [reportCount, setReportCount] = useState(0);

  // --- Initialize map once ---------------------------------------------------
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView(URALSK_CENTER, DEFAULT_ZOOM);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    pipeLayerRef.current = L.layerGroup().addTo(map);
    reportLayerRef.current = L.layerGroup().addTo(map);
    floodLayerRef.current = L.layerGroup().addTo(map);

    if (onMapClick) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        onMapClick(e.latlng.lat, e.latlng.lng);
        L.marker(e.latlng).addTo(reportLayerRef.current!);
      });
    }

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [onMapClick]);

  // --- Load flood zones (static hazard overlay) -------------------------------
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from('flood_zones').select('*');
      if (error || !floodLayerRef.current) return;
      floodLayerRef.current.clearLayers();
      data?.forEach((zone) => {
        L.geoJSON(zone.geom, {
          style: { color: '#2563eb', fillColor: '#3b82f6', fillOpacity: 0.15, weight: 1 },
        })
          .bindTooltip(zone.name)
          .addTo(floodLayerRef.current!);
      });
    })();
  }, []);

  // --- Load pipe segments, color-coded by FRI bucket --------------------------
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('pipe_segments')
        .select('id, geom, fri_score, fri_bucket, material, diameter_mm');

      if (error || !pipeLayerRef.current) return;
      pipeLayerRef.current.clearLayers();

      (data as PipeSegment[])?.forEach((segment) => {
        const latlngs = segment.geom.coordinates.map(([lng, lat]) => [lat, lng] as [number, number]);
        const color = friColor(segment.fri_score ?? 0);

        const line = L.polyline(latlngs, {
          color,
          weight: segment.fri_bucket === 'critical' ? 5 : 3,
          opacity: 0.85,
        });

        line.bindPopup(
          `<strong>${segment.material.replace('_', ' ')}</strong><br/>` +
            `DN${segment.diameter_mm}mm<br/>` +
            `FRI: ${(segment.fri_score ?? 0).toFixed(2)} (${segment.fri_bucket ?? 'unscored'})`
        );

        // Engineer/Admin views get full detail popups; citizen view stays lean.
        if (role === 'citizen') line.setStyle({ opacity: 0.4, weight: 2 });

        line.addTo(pipeLayerRef.current!);
      });
    })();
  }, [role]);

  // --- Live citizen reports: initial load + Realtime subscription -------------
  useEffect(() => {
    const renderReport = (report: CitizenReport) => {
      const marker = L.circleMarker([report.lat, report.lng], {
        radius: 8,
        color: '#7c3aed',
        fillColor: '#a855f7',
        fillOpacity: 0.9,
      });
      marker.bindPopup(
        `<strong>${report.category.replace('_', ' ')}</strong><br/>${report.description ?? ''}<br/>` +
          `<em>${new Date(report.created_at).toLocaleString()}</em>`
      );
      marker.addTo(reportLayerRef.current!);
    };

    (async () => {
      const { data } = await supabase
        .from('citizen_reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      data?.forEach((r) => renderReport(r as CitizenReport));
      setReportCount(data?.length ?? 0);
    })();

    // Only engineer/admin views need the live "wow" subscription during a demo,
    // but wiring it for all roles costs nothing and keeps citizen view fresh too.
    const channel = supabase
      .channel('citizen_reports_live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'citizen_reports' },
        (payload) => {
          renderReport(payload.new as CitizenReport);
          setReportCount((c) => c + 1);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div ref={mapContainerRef} className="h-full w-full rounded-lg" />
      <div className="absolute top-3 right-3 z-[1000] rounded-md bg-white/90 px-3 py-1.5 text-sm shadow">
        {reportCount} live reports
      </div>
    </div>
  );
}
