import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';

const Header = ({ title, showBack = false, onBackPress, rightComponent, gradient = false }) => {
  const styles = StyleSheet.create({
    container: {
      backgroundColor: gradient ? 'transparent' : colors.background,
      borderBottomWidth: gradient ? 0 : 1,
      borderBottomColor: colors.border,
      shadowColor: gradient ? 'transparent' : colors.shadowDark,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: gradient ? 0 : 0.1,
      shadowRadius: 4,
      elevation: gradient ? 0 : 3,
    },
    gradientContainer: {
      paddingTop: StatusBar.currentHeight || 0,
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: 20,
    },
    backButton: {
      marginRight: 16,
      padding: 8,
      borderRadius: 8,
      backgroundColor: gradient ? 'rgba(255, 255, 255, 0.2)' : colors.surface,
    },
    backIcon: {
      fontSize: 20,
      color: gradient ? colors.textWhite : colors.primary,
      fontWeight: '700',
    },
    title: {
      flex: 1,
      fontSize: 22,
      fontWeight: '700',
      color: gradient ? colors.textWhite : colors.text,
      letterSpacing: -0.5,
    },
    rightComponent: {
      marginLeft: 16,
      flexDirection: 'row',
      alignItems: 'center',
    },
  });

  if (gradient) {
    return (
      <LinearGradient
        colors={colors.gradientPrimary}
        style={styles.container}
      >
        <View style={styles.gradientContainer}>
          <View style={styles.content}>
            {showBack && (
              <TouchableOpacity style={styles.backButton} onPress={onBackPress}>
                <Text style={styles.backIcon}>←</Text>
              </TouchableOpacity>
            )}
            <Text style={styles.title}>{title}</Text>
            <View style={styles.rightComponent}>
              {rightComponent}
            </View>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {showBack && (
          <TouchableOpacity style={styles.backButton} onPress={onBackPress}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.title}>{title}</Text>
        <View style={styles.rightComponent}>
          {rightComponent}
        </View>
      </View>
    </View>
  );
};

export default Header;