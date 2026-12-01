
const apiKey = process.env.EXPO_PUBLIC_GOOGLE_API_KEY;

export const getAddress = async (latitude: number, longitude: number) : Promise<string> => {
    try {
        const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`
    );
    if (!response.ok) throw new Error('Request failed: ' + response.status);
    const data = await response.json();
    if (data.status !== 'OK') throw new Error('Geocoding status: ' + data.status);
    return data.results[0].formatted_address;
    } catch (error) {
        console.log(error);
        return '';
    }
};