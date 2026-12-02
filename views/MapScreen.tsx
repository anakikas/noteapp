import { TextInput, Alert, Text, View, Modal, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import { Place } from '../types/Place';
import Ionicons from '@expo/vector-icons/Ionicons';
import { getPlaces, addPlace, deletePlace } from '../database/db';
import { getAddress } from '../api/geotag';
import { colors, fonts, radius } from '../theme';

const defaultRegion = {
  latitude: 60.200692,
  longitude: 24.934302,
  latitudeDelta: 0.0322,
  longitudeDelta: 0.0221,
};
export default function MapScreen() {

  const mapRef = useRef<MapView>(null);

  const [title, setTitle] = useState('');

  const [description, setDescription] = useState('');

  const [maplist, setMaplist] = useState<Place[]>([]);

  const [rating, setRating] = useState<'like' | 'dislike'>('like');

  const [selectedPlace, setSelectedPlace] = useState<{
    latitude: number, longitude: number
  } | null>(null);

  const [viewedPlace, setViewedPlace] = useState<Place | null>(null);


  const handleLongPress = (e: any) => {
    setSelectedPlace(e.nativeEvent.coordinate);
  };

  const closeModal = () => {
    setSelectedPlace(null);
    setViewedPlace(null);
    setTitle('');
    setDescription('');
  };

  const handleSavePlace = async () => {
    if (title.trim() === '' || !selectedPlace) return;
    const address = await getAddress(selectedPlace.latitude, selectedPlace.longitude);
    const newPlace: Place = {
      id: Date.now(),
      title: title, description: description, latitude: selectedPlace.latitude, longitude: selectedPlace.longitude, rating: rating,
      address: address
    };
    try {
      await addPlace(newPlace);
      setMaplist([...maplist, newPlace]);
      setTitle('');
      setDescription('');
      setSelectedPlace(null);
      setViewedPlace(null);
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeletePlace = async (place: Place) => {
    try {
      await deletePlace(place.id);
      setMaplist(maplist.filter(p => p.id !== place.id));
      closeModal();
    } catch (error) {
      console.log(error);
    }
  };


useEffect(() => {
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
},
  []);

return (

  <View style={{ flex: 1 }}>

    <MapView
      ref={mapRef}
      style={{ flex: 1 }}
      initialRegion={defaultRegion}
      showsUserLocation
      onLongPress={handleLongPress}
    >

      {selectedPlace && (<Marker coordinate={selectedPlace} />)}

      {maplist.map(p => (<Marker key={p.id} coordinate={{ latitude: p.latitude, longitude: p.longitude }} title={p.title} description={p.description + '\n' + p.address} pinColor={p.rating === 'like' ? colors.accent : colors.text} onPress={() => setViewedPlace(p)} />))}
    </MapView>

    <Modal
      visible={selectedPlace !== null || viewedPlace !== null}
      transparent
      animationType="fade"
      onRequestClose={closeModal}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>{viewedPlace ? 'Place' : 'New place'}</Text>

          <TextInput
            style={styles.input}
            placeholder="Name"
            placeholderTextColor={colors.textSecondary}
            value={viewedPlace ? viewedPlace.title : title}
            onChangeText={setTitle}
            editable={!viewedPlace}
          />
          <TextInput
            style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
            placeholder="Why I liked it"
            placeholderTextColor={colors.textSecondary}
            value={viewedPlace ? viewedPlace.description : description}
            onChangeText={setDescription}
            editable={!viewedPlace}
            multiline
          />

          {viewedPlace && viewedPlace.address ? (
            <Text style={styles.addressText}>{viewedPlace.address}</Text>
          ) : null}

          <View style={styles.ratingRow}>
            <TouchableOpacity onPress={() => { if (!viewedPlace) setRating('like') }}>
              <Ionicons name="thumbs-up-outline" size={30}
                color={(viewedPlace ? viewedPlace.rating : rating) === 'like' ? colors.accent : colors.navInactive} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { if (!viewedPlace) setRating('dislike') }}>
              <Ionicons name="thumbs-down-outline" size={30}
                color={(viewedPlace ? viewedPlace.rating : rating) === 'dislike' ? colors.accent : colors.navInactive} />
            </TouchableOpacity>
          </View>

          <View style={styles.buttonRow}>
            {viewedPlace ? (
              <>
                <TouchableOpacity onPress={() => handleDeletePlace(viewedPlace)}>
                  <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={closeModal}>
                  <Text style={styles.saveText}>Close</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity onPress={closeModal}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={handleSavePlace}>
                  <Text style={styles.saveText}>Save</Text>
                </TouchableOpacity>
              </>
            )}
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
  addressText: { fontFamily: fonts.body, fontSize: 13, color: colors.textSecondary, marginBottom: 12 },
  deleteText: { fontFamily: fonts.subtitle, color: colors.accent, padding: 10 },
}); 

function setMaplist(data: Place[]) {
  throw new Error('Function not implemented.');
}
