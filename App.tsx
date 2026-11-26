import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import NoteScreen from './views/NoteScreen';
import MapScreen from './views/MapScreen';
import ReminderScreen from './views/ReminderScreen';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const Tab = createBottomTabNavigator();

export default function App() {


  return (
    <View style={styles.container}>
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Notes"
            component={NoteScreen} 
            options={{ 
            tabBarLabel: 'NOTES',
            tabBarIcon: ({ size, color }) =>  <Ionicons name={'bookmark-outline'} size={size} color={color} />
            }}  
            />
          <Tab.Screen name="Map"
            component={MapScreen}
            options={{ 
            tabBarLabel: 'MAP',
            tabBarIcon: ({ size, color }) =>  <Ionicons name={'location-sharp'} size={size} color={color} />
            }}
            />
          <Tab.Screen name="Reminders"
            component={ReminderScreen}
            options={{ 
            tabBarLabel: 'REMINDER',
            tabBarIcon: ({ size, color }) =>  <Ionicons name={'notifications-sharp'} size={size} color={color} />
            }}
            />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
    </View>
  );
}



