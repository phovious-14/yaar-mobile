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

export async function captureCurrentDeliveryLocation(): Promise<CapturedDeliveryLocation> {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
        throw new Error('Allow location access so Yaar can find suppliers near this delivery point.');
    }

    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    const places = await Location.reverseGeocodeAsync(position.coords);
    const place = places[0];
    const label = [place?.name, place?.district, place?.city, place?.region, place?.postalCode]
        .map(value => value?.trim())
        .filter((value): value is string => !!value)
        .filter((value, index, values) => values.indexOf(value) === index)
        .slice(0, 4)
        .join(', ');

    return {
        label: label || 'Current delivery location',
        gps: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy ?? undefined,
        },
    };
}
