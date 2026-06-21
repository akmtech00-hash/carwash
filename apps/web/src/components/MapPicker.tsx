'use client';

import { useState, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { MapPin, Crosshair, Loader2 } from 'lucide-react';
import { searchAddresses, reverseGeocode, AddressSuggestion } from '@/lib/geocoding';
import useGeolocation from '@/hooks/useGeolocation';

const MapPickerInner = dynamic(() => import('@/components/MapPickerInner'), { ssr: false });

interface MapPickerProps {
  initialLat?: number;
  initialLng?: number;
  onLocationSelect: (lat: number, lng: number, address: string) => void;
}

export default function MapPicker({ initialLat = 40.7128, initialLng = -74.006, onLocationSelect }: MapPickerProps) {
  const [lat, setLat] = useState(initialLat);
  const [lng, setLng] = useState(initialLng);
  const [address, setAddress] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const { lat: myLat, lng: myLng, loading: geoLoading } = useGeolocation();
  const searchTimeoutRef = useRef<NodeJS.Timeout>(null);

  const handleMapClick = useCallback(async (newLat: number, newLng: number) => {
    setLat(newLat);
    setLng(newLng);
    const addr = await reverseGeocode(newLat, newLng);
    setAddress(addr);
    onLocationSelect(newLat, newLng, addr);
  }, [onLocationSelect]);

  const handleUseMyLocation = useCallback(() => {
    if (myLat !== null && myLng !== null) {
      handleMapClick(myLat, myLng);
    }
  }, [myLat, myLng, handleMapClick]);

  const handleSearch = useCallback((value: string) => {
    setSearchQuery(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (value.length < 3) { setSuggestions([]); return; }
    searchTimeoutRef.current = setTimeout(async () => {
      setSearching(true);
      const results = await searchAddresses(value);
      setSuggestions(results);
      setSearching(false);
    }, 500);
  }, []);

  const handleSelectSuggestion = useCallback((suggestion: AddressSuggestion) => {
    setLat(suggestion.lat);
    setLng(suggestion.lng);
    setAddress(suggestion.label);
    setSearchQuery(suggestion.label);
    setSuggestions([]);
    onLocationSelect(suggestion.lat, suggestion.lng, suggestion.label);
  }, [onLocationSelect]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            className="input-field pl-10 pr-10"
            placeholder="Search address..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {searching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 animate-spin" />}
        </div>
        {suggestions.length > 0 && (
          <div className="absolute z-50 w-full mt-1 glass-strong rounded-xl shadow-glass-lg border border-white/20 dark:border-white/5 max-h-48 overflow-y-auto">
            {suggestions.map((s, i) => (
              <button key={i} className="w-full text-left px-4 py-2.5 text-sm hover:bg-cyan/5 transition-colors border-b border-gray-100 dark:border-gray-800 last:border-0" onClick={() => handleSelectSuggestion(s)}>
                <span className="text-navy dark:text-white line-clamp-1">{s.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative rounded-xl overflow-hidden h-[300px] sm:h-[350px]">
        <MapPickerInner lat={lat} lng={lng} onMapClick={handleMapClick} />
        <button
          onClick={handleUseMyLocation}
          disabled={geoLoading || myLat === null}
          className="absolute top-3 right-3 z-[1000] glass-strong rounded-lg px-3 py-2 text-xs font-medium text-navy dark:text-white flex items-center gap-1.5 hover:bg-white/90 dark:hover:bg-gray-800/90 transition-colors shadow-glass disabled:opacity-50"
        >
          <Crosshair className={`w-3.5 h-3.5 ${geoLoading ? 'animate-spin' : ''}`} />
          My Location
        </button>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>Lat: {lat.toFixed(6)}, Lng: {lng.toFixed(6)}</span>
        <button type="button" className="text-cyan hover:underline" onClick={() => onLocationSelect(lat, lng, address)}>
          Confirm location
        </button>
      </div>
    </div>
  );
}
