import React from 'react';
import {Text} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {
  ActivityScreen,
  CreateScreen,
  DetailScreen,
  ExploreScreen,
  HomeScreen,
  ProfileScreen,
} from '../screens';
import {colors} from '../theme';

import type {MainTabParamList, RootStackParamList} from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const getTabIcon = (routeName: string, focused: boolean): string => {
  const icons: Record<string, {active: string; inactive: string}> = {
    Home: {active: '🏠', inactive: '🏠'},
    Explore: {active: '🔍', inactive: '🔍'},
    Create: {active: '➕', inactive: '➕'},
    Activity: {active: '🔔', inactive: '🔔'},
    Profile: {active: '👤', inactive: '👤'},
  };

  const icon = icons[routeName] || {active: '📱', inactive: '📱'};
  return focused ? icon.active : icon.inactive;
};

const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBarBackground,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: 8,
          height: 60,
        },
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarIcon: ({focused}) => {
          const icon = getTabIcon(route.name, focused);
          return (
            <Text style={{fontSize: 20, opacity: focused ? 1 : 0.6}}>
              {icon}
            </Text>
          );
        },
        tabBarLabelStyle: {
          fontSize: 11,
          marginTop: 2,
        },
      })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Create" component={CreateScreen} />
      <Tab.Screen name="Activity" component={ActivityScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTintColor: colors.text,
          headerTitleStyle: {
            fontWeight: '600',
          },
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}>
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Detail"
          component={DetailScreen}
          options={({route}) => ({
            title: route.params?.title || 'Detail',
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
