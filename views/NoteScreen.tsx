import {useState, useEffect} from 'react';
import {TextInput, Alert, FlatList, View, Text, StyleSheet, Modal, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Note } from '../types/Note';
import {getNotes, addNote, deleteNote } from '../database/db';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, fonts, radius } from '../theme';

export default function Notes () {

  const [title, setTitle]= useState ('');
  const [description, setDescription]= useState ('');

  const [noteslist, setNoteslist] = useState <Note[]>([]); 

  const [modalVisible, setModalVisible] = useState(false);

  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  
 

  const handleSave = async ()=> {
    if (title.trim() === '') return;
    const newNote: Note = {id: Date.now(), title: title, description: description };
    try {
      await addNote (newNote);
      setNoteslist ([...noteslist, newNote]);
      setTitle('');
      setDescription('');
    } catch (error) {
      console.log(error);
    }
  }


  const handleDelete = (id:number) => {
      Alert.alert('Delete note', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel'},
        { text: 'OK', onPress: async () => 
          { await deleteNote(id);
          setNoteslist(noteslist.filter(n => n.id !== id))}}
      ]);  
  }

  useEffect (() => {
    const load = async () => {
      try {
        const data = await getNotes();
        console.log('notes loaded:', data.length);
        setNoteslist(data);
      } catch (error) {
        console.log(error);
      }
    };
    load();
  }, []);

  return ( 
      <SafeAreaView style={styles.container}>
        <FlatList
          data={noteslist}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={{ alignItems: 'center', paddingTop: 8, paddingBottom: 100 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => setSelectedNote(item)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardText} numberOfLines={2}>{item.description}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item.id)}>
              <Ionicons name="trash-outline" size={20} color={colors.accent} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
        <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
      <Ionicons name="add" size={28} color={colors.onAccent} />
    </TouchableOpacity>

    <Modal
      visible={modalVisible}
      transparent
      animationType="fade"
      onRequestClose={() => setModalVisible(false)}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>New note</Text>

          <TextInput
            style={styles.input}
            placeholder="Title"
            value={title}
            onChangeText={setTitle}
            placeholderTextColor={colors.textSecondary}
          />
          <TextInput
            style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
            placeholder="Description"
            value={description}
            onChangeText={setDescription}
            placeholderTextColor={colors.textSecondary}
            multiline
          />

          <View style={styles.buttonRow}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>

    <Modal
      visible={selectedNote !== null}
      transparent
      animationType="fade"
      onRequestClose={() => setSelectedNote(null)}
      >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>{selectedNote?.title}</Text>
          <Text style={styles.detailText}>{selectedNote?.description}</Text>
          <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.saveButton} onPress={() => setSelectedNote(null)}>
          <Text style={styles.saveText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
  </SafeAreaView>
  );
}

const styles = StyleSheet.create({ 
  container: { flex: 1, backgroundColor: colors.background },
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', alignItems: 'center' },
  card: {
    width: '90%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 10,
  },
  cardTitle: { fontFamily: fonts.title, fontSize: 15, color: colors.accent },
  cardText: { fontFamily: fonts.body, fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  modalCard: { width: '85%', backgroundColor: colors.card, borderRadius: radius.modal, padding: 20 },
  modalTitle: { fontFamily: fonts.title, fontSize: 20, color: colors.text, marginBottom: 14 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.input, padding: 10, marginBottom: 12, fontFamily: fonts.body, color: colors.text },
  detailText: { fontFamily: fonts.body, fontSize: 15, color: colors.textSecondary, marginBottom: 18, lineHeight: 22 },
  buttonRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12 },
  cancelText: { fontFamily: fonts.body, color: colors.textSecondary, padding: 10 },
  saveButton: { backgroundColor: colors.accent, borderRadius: radius.button, paddingVertical: 10, paddingHorizontal: 18 },
  saveText: { fontFamily: fonts.subtitle, color: colors.onAccent },
  fab: { position: 'absolute', right: 20, bottom: 24, width: 54, height: 54, borderRadius: 16, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
}); 