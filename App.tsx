
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import NoteScreen from './views/NoteScreen';
import MapScreen from './views/MapScreen';
import ReminderScreen from './views/ReminderScreen';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors, fonts, radius } from './theme';

const Tab = createBottomTabNavigator();

export default function App() {

  return (
    <SafeAreaProvider>     
      <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: fonts.title, color: colors.text },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.navInactive,
        tabBarStyle: { backgroundColor: colors.card, borderTopWidth: 0 },
        tabBarLabelStyle: { fontFamily: fonts.body },
        sceneStyle: { backgroundColor: colors.background },
        }}
        >
          <Tab.Screen name="Notes"
            component={NoteScreen} 
            options={{ 
            tabBarIcon: ({ size, color }) =>  <Ionicons name={'bookmark-outline'} size={size} color={color} />
            }}  
            />
          <Tab.Screen name="Map"
            component={MapScreen}
            options={{ 
            tabBarIcon: ({ size, color }) =>  <Ionicons name={'location-sharp'} size={size} color={color} />
            }}
            />
          <Tab.Screen name="Reminders"
            component={ReminderScreen}
            options={{ 
            tabBarIcon: ({ size, color }) =>  <Ionicons name={'notifications-sharp'} size={size} color={color} />
            }}
            />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
