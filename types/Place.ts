export type Place = {
    id: number;
    title: string;
    description: string;
    latitude: number;
    longitude: number;
    rating: 'like' | 'dislike';
    address: string;
};