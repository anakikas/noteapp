import { Button, FlatList, Text, TextInput, View, Modal, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import {useState, useEffect} from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import {getReminders, addReminder, deleteReminder } from '../database/db';
import { Reminder } from '../types/Reminder';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, fonts, radius } from '../theme';


Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
    }),
});


export default function ReminderScreen () {

    const [title, setTitle] = useState('');
    const [date, setDate] = useState <Date>(new Date()); 
    const [reminders, setReminders] = useState <Reminder[]>([]); 
    const [showPicker,setShowPicker] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);

    useEffect (() => {
        const load = async () => {
            try {
                setReminders(await getReminders());
            } catch (error) {
                console.log(error);
            }
        };
        load();
    }, []);

    const handleSaveReminder = async () => {
        try {
            await Notifications.requestPermissionsAsync();
            const notificationId = await Notifications.scheduleNotificationAsync({
                content: { title: title },
                trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: date,
                },
            });
            const newReminder: Reminder = {
                id: Date.now(),
                title: title,
                date: date.toISOString(),
                done: 0,
                notificationId: notificationId,
            };
            await addReminder (newReminder);
            setReminders([...reminders, newReminder]);
            setTitle('');
            setModalVisible(false);
            }   catch (error) {
            console.log(error);
            }
        };

    const handleDeleteReminder = async (item: Reminder)=> {
        try {
            await Notifications.cancelScheduledNotificationAsync(item.notificationId);
            await deleteReminder(item.id);
            setReminders(reminders.filter(r => r.id !== item.id));
        }   catch (error) {
            console.log(error);
        }
    };

    return (
        <View style={{ flex: 1 }}>
      
          <FlatList
            data={reminders}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={{ paddingTop: 8, paddingBottom: 100 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardText}>{new Date(item.date).toLocaleString()}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteReminder(item)}>
                  <Ionicons name="trash-outline" size={20} color={colors.accent} />
                </TouchableOpacity>
              </View>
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
                <Text style={styles.modalTitle}>New reminder</Text>
      
                <TextInput
                  style={styles.input}
                  placeholder="Reminder"
                  placeholderTextColor={colors.textSecondary}
                  value={title}
                  onChangeText={setTitle}
                />
      
                <Text style={styles.dateText}>{date.toLocaleString()}</Text>
                <TouchableOpacity onPress={() => setShowPicker(true)}>
                  <Text style={styles.linkText}>Choose date</Text>
                </TouchableOpacity>
      
                {showPicker && (
                  <DateTimePicker
                    value={date}
                    mode="datetime"
                    accentColor={colors.text}
                    themeVariant="light"
                    onChange={(event, selected) => {
                      setShowPicker(false);
                      if (selected) setDate(selected);
                    }}
                  />
                )}
      
                <View style={styles.buttonRow}>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.saveButton} onPress={handleSaveReminder}>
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
    buttonRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12, marginTop: 8 },
    cancelText: { fontFamily: fonts.body, color: colors.textSecondary, padding: 10 },
    saveButton: { backgroundColor: colors.accent, borderRadius: radius.button, paddingVertical: 10, paddingHorizontal: 18 },
    saveText: { fontFamily: fonts.subtitle, color: colors.onAccent },
    card: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.card, padding: 14, marginHorizontal: 16, marginBottom: 10 },
    cardTitle: { fontFamily: fonts.subtitle, fontSize: 15, color: colors.text },
    cardText: { fontFamily: fonts.body, fontSize: 13, color: colors.textSecondary, marginTop: 2 },
    dateText: { fontFamily: fonts.body, color: colors.text, marginBottom: 6 },
    linkText: { fontFamily: fonts.subtitle, color: colors.accent, marginBottom: 12 },
    fab: { position: 'absolute', right: 20, bottom: 24, width: 54, height: 54, borderRadius: 16, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  });