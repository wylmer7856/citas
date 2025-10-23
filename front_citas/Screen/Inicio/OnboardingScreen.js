import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const OnboardingScreen = ({ navigation }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef(null);

  // Professional healthcare slides
  const slides = [
    {
      id: 1,
      icon: 'medical',
      title: 'Advanced Healthcare',
      description: 'State-of-the-art medical technology with AI-powered diagnostics and personalized treatment plans.'
    },
    {
      id: 2,
      icon: 'shield-checkmark',
      title: 'Secure & Compliant',
      description: 'HIPAA-compliant platform with enterprise-grade security and encrypted data protection.'
    },
    {
      id: 3,
      icon: 'analytics',
      title: 'Smart Analytics',
      description: 'Real-time healthcare insights and predictive analytics for better patient outcomes.'
    }
  ];

  // Auto-scroll functionality
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({
          x: ((currentSlide + 1) % slides.length) * width,
          animated: true,
        });
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [currentSlide, slides.length]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Background Gradient */}
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.backgroundGradient}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Ionicons name="medical" size={32} color="#00d4ff" />
          </View>
        </View>
        <Text style={styles.headerTitle}>MediCare Pro</Text>
        <Text style={styles.headerSubtitle}>Healthcare Management System</Text>
      </View>

      {/* Carousel */}
      <View style={styles.carouselContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
            setCurrentSlide(slideIndex);
          }}
        >
          {slides.map((slide, index) => (
            <View key={slide.id} style={[styles.slide, { width }]}>
              <View style={styles.slideContent}>
                <View style={styles.slideIconContainer}>
                  <Ionicons name={slide.icon} size={48} color="#00d4ff" />
                </View>
                <Text style={styles.slideTitle}>{slide.title}</Text>
                <Text style={styles.slideDescription}>{slide.description}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
        
        {/* Dots Indicator */}
        <View style={styles.dotsContainer}>
          {slides.map((_, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dot,
                { backgroundColor: index === currentSlide ? '#00d4ff' : 'rgba(255, 255, 255, 0.3)' },
              ]}
              onPress={() => setCurrentSlide(index)}
            />
          ))}
        </View>
      </View>

      {/* Features Section */}
      <View style={styles.featuresSection}>
        <Text style={styles.featuresTitle}>Key Features</Text>
        <View style={styles.featuresGrid}>
          <View style={styles.featureCard}>
            <Ionicons name="calendar-clear" size={24} color="#00d4ff" />
            <Text style={styles.featureTitle}>Smart Scheduling</Text>
            <Text style={styles.featureDescription}>AI-powered appointment optimization</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="notifications" size={24} color="#00d4ff" />
            <Text style={styles.featureTitle}>Notifications</Text>
            <Text style={styles.featureDescription}>Intelligent reminder system</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="shield-checkmark" size={24} color="#00d4ff" />
            <Text style={styles.featureTitle}>Security</Text>
            <Text style={styles.featureDescription}>HIPAA compliant protection</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="analytics" size={24} color="#00d4ff" />
            <Text style={styles.featureTitle}>Analytics</Text>
            <Text style={styles.featureDescription}>Real-time healthcare insights</Text>
          </View>
        </View>
      </View>

      {/* Action Section */}
      <View style={styles.actionSection}>
        <View style={styles.actionContent}>
          <Text style={styles.actionTitle}>Ready to get started?</Text>
          <Text style={styles.actionSubtitle}>
            Join thousands of healthcare professionals using MediCare Pro
          </Text>
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => navigation.navigate('Login')}
            >
              <LinearGradient
                colors={['#00d4ff', '#0099cc']}
                style={styles.buttonGradient}
              >
                <Ionicons name="log-in" size={20} color="#ffffff" />
                <Text style={styles.buttonText}>Sign In</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.registerButton}
              onPress={() => navigation.navigate('Register')}
            >
              <LinearGradient
                colors={['rgba(0, 212, 255, 0.1)', 'rgba(0, 153, 204, 0.1)']}
                style={styles.buttonGradient}
              >
                <Ionicons name="person-add" size={20} color="#00d4ff" />
                <Text style={styles.registerButtonText}>Sign Up</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © 2024 MediCare Pro. All rights reserved.
        </Text>
        <Text style={styles.footerSubtext}>Powered by advanced healthcare technology</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
    paddingHorizontal: 24,
  },
  logoContainer: {
    marginBottom: 24,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.3)',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 8,
    letterSpacing: -1,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#00d4ff',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  carouselContainer: {
    height: 300,
    marginBottom: 40,
  },
  slide: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  slideContent: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    padding: 32,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.1)',
    maxWidth: width - 48,
  },
  slideIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.3)',
  },
  slideTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  slideDescription: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '500',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  featuresSection: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  featuresTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 24,
    letterSpacing: -0.5,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureCard: {
    width: (width - 60) / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.1)',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    lineHeight: 16,
    fontWeight: '500',
  },
  actionSection: {
    paddingHorizontal: 24,
    paddingVertical: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: 20,
    borderRadius: 24,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.1)',
  },
  actionContent: {
    alignItems: 'center',
  },
  actionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  actionSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 32,
    fontWeight: '500',
    lineHeight: 24,
  },
  buttonContainer: {
    width: '100%',
  },
  loginButton: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#00d4ff',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  registerButton: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#00d4ff',
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  registerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00d4ff',
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '500',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.3)',
    fontWeight: '400',
  },
});

export default OnboardingScreen;