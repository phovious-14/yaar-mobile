import * as Location from 'expo-location';

export type DeliveryGps = {
    latitude: number;
    longitude: number;
    accuracy?: number;
};

export type CapturedDeliveryLocation = {
    label: string;
    gps: DeliveryGps;
};

export async function resolveDeliveryArea(query: string): Promise<CapturedDeliveryLocation> {
    const label = query.trim();
    if (label.length < 3) throw new Error('Enter a delivery city, area, or PIN code.');
    const permission = await Location.requestForegroundPermissionsAsync().catch(() => null);
    if (permission?.status !== 'granted') {
        throw new Error('Allow location access to search delivery areas, or enable it in phone settings.');
    }
    const places = await Location.geocodeAsync(label).catch(() => []);
    const place = places[0];
    if (!place || !Number.isFinite(place.latitude) || !Number.isFinite(place.longitude)) {
        throw new Error('Could not find that delivery area. Try a city and PIN code.');
    }
    return { label, gps: { latitude: place.latitude, longitude: place.longitude } };
}

export async function captureCurrentDeliveryLocation(): Promise<CapturedDeliveryLocation> {
    const servicesEnabled = await Location.hasServicesEnabledAsync().catch(() => true);
    if (!servicesEnabled) {
        throw new Error('Turn on phone location, then tap Location again.');
    }

    const permission = await Location.requestForegroundPermissionsAsync().catch(() => null);
    if (!permission) {
        throw new Error('Could not open the location permission prompt. Check app permissions and try again.');
    }
    if (permission.status !== 'granted') {
        throw new Error('Allow location access so Yaar can find suppliers near this delivery point.');
    }

    const recentPosition = await Location.getLastKnownPositionAsync({
        maxAge: 2 * 60 * 1000,
        requiredAccuracy: 100,
    }).catch(() => null);
    const position = recentPosition || await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const latitude = Number(position.coords.latitude);
    const longitude = Number(position.coords.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
        throw new Error('Your phone returned an invalid location. Turn location on and try again.');
    }
    const coordinateLabel = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
    const places = await Location.reverseGeocodeAsync({ latitude, longitude }).catch(() => []);
    const place = places[0];
    const label = [place?.name, place?.district, place?.city, place?.region, place?.postalCode]
        .map(value => value?.trim())
        .filter((value): value is string => !!value)
        .filter((value, index, values) => values.indexOf(value) === index)
        .slice(0, 4)
        .join(', ');

    return {
        label: label || coordinateLabel,
        gps: {
            latitude,
            longitude,
            accuracy: position.coords.accuracy ?? undefined,
        },
    };
}
