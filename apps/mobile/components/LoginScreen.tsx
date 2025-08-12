import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Keyboard, TouchableWithoutFeedback, Animated, ActivityIndicator } from 'react-native';
import { supabase } from '../lib/supabase';

interface LoginScreenProps {
  onLogin: () => void;
  onGuestLogin?: () => void;
}

export default function LoginScreen({ onLogin, onGuestLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error' | ''>('');
  const [slideAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      Animated.timing(slideAnim, {
        toValue: -40,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });

    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, [slideAnim]);

  const handleMagicLink = async () => {
    if (!email) {
      setStatusMessage('Please enter your email address');
      setStatusType('error');
      return;
    }

    Keyboard.dismiss();
    setIsLoading(true);
    setStatusMessage('');
    setStatusType('');

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email,
        options: {
          emailRedirectTo: 'mindfit://login-callback'
        }
      });

      if (error) {
        setStatusMessage(`Error: ${error.message}`);
        setStatusType('error');
      } else {
        setStatusMessage(`Magic link sent to ${email}! Check your email and click the link to continue.`);
        setStatusType('success');
      }
    } catch {
      setStatusMessage('Failed to send magic link. Please try again.');
      setStatusType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setIsLoading(true);
    setStatusMessage('');
    setStatusType('');

    try {
      const { error } = await supabase.auth.signInAnonymously();
      
      if (error) {
        // If anonymous sign-ins are disabled, just proceed with guest login
        console.log('Anonymous sign-ins disabled, proceeding with guest login');
        setStatusMessage('Signed in as guest successfully!');
        setStatusType('success');
        // Call the guest login callback if provided
        if (onGuestLogin) {
          onGuestLogin();
        } else {
          onLogin();
        }
      } else {
        setStatusMessage('Signed in as guest successfully!');
        setStatusType('success');
        // Call the guest login callback if provided
        if (onGuestLogin) {
          onGuestLogin();
        } else {
          onLogin();
        }
      }
    } catch {
      // If there's any error, still proceed with guest login
      console.log('Error with Supabase, proceeding with guest login');
      setStatusMessage('Signed in as guest successfully!');
      setStatusType('success');
      // Call the guest login callback if provided
      if (onGuestLogin) {
        onGuestLogin();
      } else {
        onLogin();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const handleSubmitEditing = () => {
    handleMagicLink();
  };

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard}>
      <View style={styles.container}>
        {/* Gradient Background */}
        <View style={styles.gradientBackground} />
        
        {/* Brand */}
        <View style={styles.brandContainer}>
          <Text style={styles.brandText}>MindFit</Text>
          <Text style={styles.tagline}>Fitness & Faith Combined</Text>
        </View>

        {/* Form - Moved higher and more centered */}
        <Animated.View 
          style={[
            styles.formContainer,
            { transform: [{ translateY: slideAnim }] }
          ]}
        >
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#8E8E93"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (statusMessage) {
                setStatusMessage('');
                setStatusType('');
              }
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={handleSubmitEditing}
            blurOnSubmit={false}
          />

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleMagicLink}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.buttonText}>Send Magic Link</Text>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Continue as Guest Button */}
          <TouchableOpacity
            style={[styles.guestButton, isLoading && styles.buttonDisabled]}
            onPress={handleGuestLogin}
            disabled={isLoading}
          >
            <Text style={styles.guestButtonText}>Continue as Guest</Text>
          </TouchableOpacity>

          {/* Status Message */}
          {statusMessage ? (
            <View style={[
              styles.statusContainer,
              statusType === 'success' ? styles.successContainer : styles.errorContainer
            ]}>
              <Text style={[
                styles.statusText,
                statusType === 'success' ? styles.successText : styles.errorText
              ]}>
                {statusMessage}
              </Text>
            </View>
          ) : null}
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Secure • Private • Faith-Based
          </Text>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    justifyContent: 'space-between',
    padding: 24,
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#1A1A1A',
  },
  brandContainer: {
    alignItems: 'center',
    marginTop: 60, // Reduced from 80 to give more space for buttons
  },
  brandText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    fontWeight: '400',
  },
  formContainer: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 280,
    alignSelf: 'center',
    marginTop: 40, // Reduced from 60 to give more space for buttons
  },
  input: {
    backgroundColor: '#2C2C2E',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 16,
    width: '100%',
    borderWidth: 1,
    borderColor: '#3A3A3C',
  },
  button: {
    backgroundColor: '#00D4AA',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '100%',
    height: 52,
  },
  buttonDisabled: {
    backgroundColor: '#2C2C2E',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#3A3A3C',
  },
  dividerText: {
    color: '#8E8E93',
    fontSize: 14,
    marginHorizontal: 16,
  },
  guestButton: {
    backgroundColor: '#3A3A3C',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '100%',
    height: 52,
    borderWidth: 1,
    borderColor: '#4A4A4C',
  },
  guestButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  statusContainer: {
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    width: '100%',
  },
  successContainer: {
    backgroundColor: 'rgba(0, 212, 170, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 170, 0.3)',
  },
  errorContainer: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  statusText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  successText: {
    color: '#00D4AA',
  },
  errorText: {
    color: '#FF3B30',
  },
  footer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  footerText: {
    fontSize: 12,
    color: '#6E6E73',
    textAlign: 'center',
    fontWeight: '400',
  },
}); 