import { TextInput, Button, View, TouchableOpacity } from 'react-native';
import {useState, useEffect} from 'react';
import MapView, { Marker } from 'react-native-maps';
import { Place } from '../types/Place';
import Ionicons from '@expo/vector-icons/Ionicons';
import {getPlaces, addPlace, deletePlace } from '../database/db';


export default function MapScreen () {

    const [region, setRegion] = useState({
        latitude: 60.200692,
        longitude: 24.934302,
        latitudeDelta: 0.0322,
        longitudeDelta: 0.0221,
      })
      
    const [title, setTitle] = useState('');
        
    const [description, setDescription]= useState ('');
      
    const [maplist, setMaplist] = useState <Place[]>([]); 

    const [rating, setRating] = useState <'like' | 'dislike'>('like');

    const[selectedPlace, setSelectedPlace] = useState<{ 
        latitude: number, longitude: number} | null>(null);


    const handleLongPress = (e: any) => {
        setSelectedPlace(e.nativeEvent.coordinate);
    };

    const handleSavePlace = async ()=> {
        if (title.trim() === '' || !selectedPlace) return;
        const newPlace: Place = {id: Date.now(), 
            title: title, description: description, latitude: selectedPlace.latitude, longitude: selectedPlace.longitude, rating: rating };
        try {
            await addPlace (newPlace);
            setMaplist ([...maplist, newPlace]);
            setTitle('');
            setDescription('');
            setSelectedPlace(null);
            }   catch (error) {
            console.log(error);
            }
        }


        useEffect (() => {
        const load = async () => {
          try {
            const data = await getPlaces();
            setMaplist(data);
          } catch (error) {
            console.log(error);
          }
        };
        load();
      }, []);

    return (
        <View style={{flex: 1}}>

        <MapView
            style={{flex: 1}}
            initialRegion={region} 
            onLongPress = {handleLongPress}
        >
            <Marker
                coordinate={{
                latitude: 60.201373, 
                longitude: 24.934041}}
                title='Haaga-Helia' 
            />
        {selectedPlace && ( <Marker coordinate={selectedPlace} /> )}
        
        {maplist.map(p => ( <Marker key={p.id} coordinate={{ latitude: p.latitude, longitude: p.longitude}} title={p.title} description={p.description}/>))}
        
        </MapView>             
            {selectedPlace && (
                <View style={{ padding: 10}}>
                    <TextInput placeholder='New place' value = {title} onChangeText={text => setTitle(text)}/>
                    <TextInput placeholder='Description' value = {description} onChangeText={text => setDescription(text)} />
                    <View style ={{ flexDirection: 'row'}}>
                        <TouchableOpacity onPress={() => setRating('like')}>
                            <Ionicons name="thumbs-up-sharp" size={24} color={rating === 'like' ? 'green' : 'gray'} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setRating('dislike')}>
                            <Ionicons name="thumbs-down-sharp" size={24} color={rating === 'dislike' ? 'red' : 'gray'} />
                        </TouchableOpacity>
                    </View>
                <Button title="Save" onPress={handleSavePlace} />
            </View>
            )}
        </View>
    );
}
