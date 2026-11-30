import {useState, useEffect} from 'react';
import {TextInput, Button, Alert, FlatList, View, Text, StyleSheet} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Note } from '../types/Note';
import {getNotes, addNote, deleteNote } from '../database/db';


export default function Notes () {

  const [title, setTitle]= useState ('');
  const [description, setDescription]= useState ('');

  const [noteslist, setNoteslist] = useState <Note[]>([]); 

 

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
        setNoteslist(data);
      } catch (error) {
        console.log(error);
      }
    };
    load();
  }, []);

  return ( 
      <SafeAreaView style={styles.container}>
        <TextInput 
          style={{fontSize: 18, width: 200}} 
          placeholder='Add new note' 
          value = {title}
          onChangeText={text => setTitle(text)}
        />
        <TextInput 
          style={{fontSize: 18, width: 200}} 
          placeholder='Description' 
          value = {description}
          onChangeText={text => setDescription(text)}
        />
        <Button title="Save" onPress={handleSave} />
        <FlatList
          data={noteslist}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={{ flexDirection:'row'}}>
            <View>
              <Text>{item.title}</Text>
              <Text>{item.description}</Text>
            </View>
            <Button title="Delete" onPress={() => handleDelete(item.id)}/>
            </View>
          )}
        />
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({ container: { flex: 1 } })