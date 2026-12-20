import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { StyleProp, TextProps, TextStyle } from 'react-native';
import { Text } from '@/components/ui/Typography';

const coordinatePattern = /(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/;
const addressCache = new Map<string, string>();

function coordinatesIn(value?: string | null) {
    const match = value?.match(coordinatePattern);
    if (!match) return null;
    const latitude = Number(match[1]);
    const longitude = Number(match[2]);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
    return { latitude, longitude, source: match[0] };
}

function placeLabel(place: Location.LocationGeocodedAddress) {
    const values = [place.name, place.street, place.district, place.subregion, place.city, place.region, place.postalCode, place.country]
        .map(value => value?.trim())
        .filter((value): value is string => !!value);
    return values.filter((value, index) => values.indexOf(value) === index).slice(0, 4).join(', ');
}

function withoutRawCoordinates(value: string, source: string) {
    const replacement = 'Shared map location';
    return value.replace(source, replacement);
}

export function useResolvedAddress(value?: string | null) {
    const [displayValue, setDisplayValue] = useState(value || 'Location not shared');

    useEffect(() => {
        const rawValue = value?.trim();
        if (!rawValue) {
            setDisplayValue('Location not shared');
            return;
        }
        const coordinates = coordinatesIn(rawValue);
        if (!coordinates) {
            setDisplayValue(rawValue);
            return;
        }

        const cacheKey = `${coordinates.latitude.toFixed(6)},${coordinates.longitude.toFixed(6)}`;
        const cached = addressCache.get(cacheKey);
        if (cached) {
            setDisplayValue(rawValue.replace(coordinates.source, cached));
            return;
        }

        let active = true;
        setDisplayValue(withoutRawCoordinates(rawValue, coordinates.source));
        Location.reverseGeocodeAsync({ latitude: coordinates.latitude, longitude: coordinates.longitude })
            .then(results => {
                if (!active) return;
                const resolved = results[0] ? placeLabel(results[0]) : '';
                if (resolved) addressCache.set(cacheKey, resolved);
                setDisplayValue(rawValue.replace(coordinates.source, resolved || 'Shared map location'));
            })
            .catch(() => {
                if (active) setDisplayValue(withoutRawCoordinates(rawValue, coordinates.source));
            });
        return () => { active = false; };
    }, [value]);

    return displayValue;
}

export function ResolvedLocationText({ value, style, ...props }: TextProps & { value?: string | null; style?: StyleProp<TextStyle> }) {
    const label = useResolvedAddress(value);
    return <Text style={style} {...props}>{label}</Text>;
}
