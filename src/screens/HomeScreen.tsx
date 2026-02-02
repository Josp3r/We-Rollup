import React from 'react';
import {Dimensions, StyleSheet, Text, View} from 'react-native';

import {Globe} from '../components';
import {colors} from '../theme';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const GLOBE_SIZE = Math.min(SCREEN_WIDTH * 0.85, 350);

export const HomeScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.globeContainer}>
        <Globe
          size={GLOBE_SIZE}
          autoRotateSpeed={0.003}
          primaryColor={colors.primary}
          glowColor={colors.primary}
          dotColor="#ffffff"
          backgroundColor="transparent"
        />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>玩乐园</Text>
        <Text style={styles.subtitle}>Connect the world together</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  globeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
