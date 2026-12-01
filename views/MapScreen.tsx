import { TextInput, Alert, Text, View, Modal, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import {useState, useEffect, useRef} from 'react';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import { Place } from '../types/Place';
import Ionicons from '@expo/vector-icons/Ionicons';
import {getPlaces, addPlace, deletePlace } from '../database/db';
import { getAddress } from '../api/geotag';
import { colors, fonts, radius } from '../theme';

const defaultRegion = {
    latitude: 60.200692,
    longitude: 24.934302,
    latitudeDelta: 0.0322,
    longitudeDelta: 0.0221,
  };
export default function MapScreen () {

    const mapRef = useRef<MapView>(null);
      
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
        const address = await getAddress(selectedPlace.latitude, selectedPlace.longitude);
        const newPlace: Place = {
            id: Date.now(),
            title: title, description: description, latitude: selectedPlace.latitude, longitude: selectedPlace.longitude, rating: rating,
            address: address
        };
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

      useEffect(() => {
        const locate = async () => {
          try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
              Alert.alert('Location not allowed');
              return;
            }
            const position = await Location.getCurrentPositionAsync({});
            mapRef.current?.animateToRegion(
              {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              },
              600
            );
          } catch (error) {
            console.log(error);
          }
        };
        locate();
    }, []);

    return (
        <View style={{flex: 1}}>

        <MapView
            ref={mapRef}
            style={{ flex: 1 }}
            initialRegion={defaultRegion}
            showsUserLocation
            onLongPress={handleLongPress}
        >

        {selectedPlace && ( <Marker coordinate={selectedPlace} /> )}
        
        {maplist.map(p => ( <Marker key={p.id} coordinate={{ latitude: p.latitude, longitude: p.longitude}} title={p.title} description={p.description + '\n' + p.address} pinColor={p.rating === 'like' ? colors.accent : colors.text}/>))}
        </MapView>  
            <View style={styles.hint}>
            <Text style={styles.hintText}>Long press on the map to add a place</Text>
            </View>

            <Modal
                visible={selectedPlace !== null}
                transparent
                animationType="fade"
                onRequestClose={() => setSelectedPlace(null)}
                >
            <KeyboardAvoidingView
                style={styles.overlay}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
            <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New place</Text>

            <TextInput
                style={styles.input}
                placeholder="Name"
                placeholderTextColor={colors.textSecondary}
                value={title}
                onChangeText={setTitle}
            />
            <TextInput
                style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
                placeholder="Why I liked it"
                placeholderTextColor={colors.textSecondary}
                value={description}
                onChangeText={setDescription}
                multiline
            />

            <View style={styles.ratingRow}>
            <TouchableOpacity onPress={() => setRating('like')}>
                <Ionicons name="thumbs-up-outline" size={30}
                color={rating === 'like' ? colors.accent : colors.navInactive} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setRating('dislike')}>
                <Ionicons name="thumbs-down-outline" size={30}
                color={rating === 'dislike' ? colors.accent : colors.navInactive} />
            </TouchableOpacity>
            </View>

            <View style={styles.buttonRow}>
            <TouchableOpacity onPress={() => { setSelectedPlace(null); setTitle(''); setDescription(''); }}>
                <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSavePlace}>
                <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
            </View>
        </View>
    </KeyboardAvoidingView>
    </Modal>
</View>

);
}


const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', alignItems: 'center' },
    modalCard: { width: '85%', backgroundColor: colors.card, borderRadius: radius.modal, padding: 20 },
    modalTitle: { fontFamily: fonts.title, fontSize: 20, color: colors.text, marginBottom: 14 },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.input, padding: 10, marginBottom: 12, fontFamily: fonts.body, color: colors.text },
    ratingRow: { flexDirection: 'row', gap: 18, marginBottom: 16 },
    buttonRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12 },
    cancelText: { fontFamily: fonts.body, color: colors.textSecondary, padding: 10 },
    saveButton: { backgroundColor: colors.accent, borderRadius: radius.button, paddingVertical: 10, paddingHorizontal: 18 },
    saveText: { fontFamily: fonts.subtitle, color: colors.onAccent },
    hint: { position: 'absolute', top: 12, alignSelf: 'center', backgroundColor: colors.card, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14 },
    hintText: { fontFamily: fonts.body, fontSize: 12, color: colors.textSecondary },
  });