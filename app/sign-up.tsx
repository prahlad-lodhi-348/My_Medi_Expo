import { useAuth } from '@/context/AuthContext';
import { Link, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type FocusedField = 'username' | 'email' | 'password' | 'confirmPassword' | null;

export default function SignUp() {
  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [focusedField, setFocusedField] = useState<FocusedField>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const emailInputRef = useRef<TextInput>(null);
  const passwordInputRef = useRef<TextInput>(null);
  const confirmPasswordInputRef = useRef<TextInput>(null);

  const router = useRouter();
  const { register } = useAuth();

  // Goo / organic blob animation values
  const blobOneAnim = useRef(new Animated.Value(0)).current;
  const blobTwoAnim = useRef(new Animated.Value(0)).current;
  const blobThreeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loopOne = Animated.loop(
      Animated.sequence([
        Animated.timing(blobOneAnim, {
          toValue: 1,
          duration: 6500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(blobOneAnim, {
          toValue: 0,
          duration: 6500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const loopTwo = Animated.loop(
      Animated.sequence([
        Animated.timing(blobTwoAnim, {
          toValue: 1,
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(blobTwoAnim, {
          toValue: 0,
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const loopThree = Animated.loop(
      Animated.sequence([
        Animated.timing(blobThreeAnim, {
          toValue: 1,
          duration: 5500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(blobThreeAnim, {
          toValue: 0,
          duration: 5500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    loopOne.start();
    loopTwo.start();
    loopThree.start();

    return () => {
      loopOne.stop();
      loopTwo.stop();
      loopThree.stop();
    };
  }, [blobOneAnim, blobTwoAnim, blobThreeAnim]);

  const blobOneStyle = {
    transform: [
      {
        translateX: blobOneAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [-18, 28],
        }),
      },
      {
        translateY: blobOneAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [-12, 22],
        }),
      },
      {
        scale: blobOneAnim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [1, 1.14, 0.96],
        }),
      },
    ],
  };

  const blobTwoStyle = {
    transform: [
      {
        translateX: blobTwoAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [20, -26],
        }),
      },
      {
        translateY: blobTwoAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [14, -20],
        }),
      },
      {
        scale: blobTwoAnim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [1.05, 0.92, 1.12],
        }),
      },
    ],
  };

  const blobThreeStyle = {
    transform: [
      {
        translateX: blobThreeAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [-10, 18],
        }),
      },
      {
        scale: blobThreeAnim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0.95, 1.15, 1],
        }),
      },
    ],
  };

  const handleSignUp = async (): Promise<void> => {
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();
    setErrorMessage(null);

    if (!trimmedUsername || !trimmedEmail || !password || !confirmPassword) {
      setErrorMessage('All fields are required to create your account.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register(trimmedUsername, trimmedEmail, password, confirmPassword);
      router.push({
        pathname: '/verify-otp',
        params: { email: trimmedEmail },
      });
    } catch (error: unknown) {
      console.error('Registration error:', error);
      const message =
        error instanceof Error && error.message
          ? error.message
          : 'Something went wrong while creating your account.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-950 overflow-hidden">
      {/* Ambient Goo / Organic Healthcare Blobs */}
      <View pointerEvents="none" className="absolute inset-0">
        <Animated.View
          style={[
            blobOneStyle,
            {
              width: 260,
              height: 220,
              borderTopLeftRadius: 130,
              borderTopRightRadius: 90,
              borderBottomLeftRadius: 85,
              borderBottomRightRadius: 140,
            },
          ]}
          className="absolute -top-12 -left-14 bg-teal-500/20"
        />

        <Animated.View
          style={[
            blobTwoStyle,
            {
              width: 280,
              height: 240,
              borderTopLeftRadius: 110,
              borderTopRightRadius: 150,
              borderBottomLeftRadius: 135,
              borderBottomRightRadius: 80,
            },
          ]}
          className="absolute top-28 -right-20 bg-cyan-500/15"
        />

        <Animated.View
          style={[
            blobThreeStyle,
            {
              width: 220,
              height: 200,
              borderTopLeftRadius: 120,
              borderTopRightRadius: 85,
              borderBottomLeftRadius: 140,
              borderBottomRightRadius: 100,
            },
          ]}
          className="absolute -bottom-16 left-10 bg-emerald-500/15"
        />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          keyboardShouldPersistTaps="handled"
          className="px-6 py-10"
        >
          {/* Healthcare Brand Header */}
          <View className="mb-7">
            <View className="self-start flex-row items-center bg-teal-500/15 border border-teal-400/30 px-3.5 py-2 rounded-full mb-4">
              {/* Medical Cross Emblem */}
              <View className="w-5 h-5 rounded-full bg-teal-400/20 items-center justify-center mr-2">
                <View className="w-2.5 h-1 bg-teal-300 rounded-full absolute" />
                <View className="w-1 h-2.5 bg-teal-300 rounded-full absolute" />
              </View>
              <Text className="text-teal-200 text-xs font-bold tracking-widest uppercase">
                MY_medi Dose Tracker
              </Text>
            </View>

            <Text className="text-white text-4xl font-bold tracking-tight">
              Create account
            </Text>
            <Text className="text-slate-300 text-base mt-2 leading-6">
              Join MY_medi to track your doses and stay on schedule.
            </Text>
          </View>

          {/* Clinical Card Container */}
          <View className="bg-slate-900/90 border border-slate-800 p-6 rounded-[30px] shadow-2xl">
            {errorMessage ? (
              <View className="mb-4 bg-rose-500/15 border border-rose-500/40 rounded-2xl px-4 py-3">
                <Text className="text-rose-200 text-sm font-medium">{errorMessage}</Text>
              </View>
            ) : null}

            {/* Username Input */}
            <View className="mb-4">
              <Text className="text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2 ml-1">
                Username
              </Text>
              <TextInput
                className={`bg-slate-950/80 text-white px-4 py-4 rounded-2xl text-base border ${
                  focusedField === 'username'
                    ? 'border-teal-400'
                    : 'border-slate-800'
                }`}
                placeholder="Choose a username"
                placeholderTextColor="#64748b"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="username"
                returnKeyType="next"
                editable={!loading}
                value={username}
                onChangeText={(text) => {
                  setUsername(text);
                  if (errorMessage) setErrorMessage(null);
                }}
                onFocus={() => setFocusedField('username')}
                onBlur={() => setFocusedField(null)}
                onSubmitEditing={() => emailInputRef.current?.focus()}
              />
            </View>

            {/* Email Input */}
            <View className="mb-4">
              <Text className="text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2 ml-1">
                Email Address
              </Text>
              <TextInput
                ref={emailInputRef}
                className={`bg-slate-950/80 text-white px-4 py-4 rounded-2xl text-base border ${
                  focusedField === 'email'
                    ? 'border-teal-400'
                    : 'border-slate-800'
                }`}
                placeholder="patient@example.com"
                placeholderTextColor="#64748b"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                editable={!loading}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errorMessage) setErrorMessage(null);
                }}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                onSubmitEditing={() => passwordInputRef.current?.focus()}
              />
            </View>

            {/* Password Input */}
            <View className="mb-4">
              <Text className="text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2 ml-1">
                Password
              </Text>
              <View
                className={`flex-row items-center bg-slate-950/80 rounded-2xl border ${
                  focusedField === 'password'
                    ? 'border-teal-400'
                    : 'border-slate-800'
                }`}
              >
                <TextInput
                  ref={passwordInputRef}
                  className="flex-1 text-white px-4 py-4 text-base"
                  placeholder="Create a password"
                  placeholderTextColor="#64748b"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="next"
                  editable={!loading}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  onSubmitEditing={() => confirmPasswordInputRef.current?.focus()}
                />

                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  disabled={loading}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 12 }}
                  className="pr-4 pl-2 py-2"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Text className="text-teal-300 font-semibold text-sm">
                    {showPassword ? 'Hide' : 'Show'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password Input */}
            <View className="mb-6">
              <Text className="text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2 ml-1">
                Confirm Password
              </Text>
              <View
                className={`flex-row items-center bg-slate-950/80 rounded-2xl border ${
                  focusedField === 'confirmPassword'
                    ? 'border-teal-400'
                    : 'border-slate-800'
                }`}
              >
                <TextInput
                  ref={confirmPasswordInputRef}
                  className="flex-1 text-white px-4 py-4 text-base"
                  placeholder="Confirm your password"
                  placeholderTextColor="#64748b"
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="done"
                  editable={!loading}
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => setFocusedField(null)}
                  onSubmitEditing={handleSignUp}
                />

                <TouchableOpacity
                  onPress={() => setShowConfirmPassword((prev) => !prev)}
                  disabled={loading}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 12 }}
                  className="pr-4 pl-2 py-2"
                  accessibilityLabel={
                    showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                  }
                >
                  <Text className="text-teal-300 font-semibold text-sm">
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Primary Healthcare CTA */}
            <TouchableOpacity
              onPress={handleSignUp}
              disabled={loading}
              activeOpacity={0.85}
              className={`py-4 rounded-2xl items-center flex-row justify-center ${
                loading ? 'bg-teal-600/60' : 'bg-teal-500 active:bg-teal-400'
              }`}
            >
              {loading ? (
                <View className="flex-row items-center gap-2.5">
                  <ActivityIndicator color="#042f2e" size="small" />
                  <Text className="text-slate-950 font-bold text-base">
                    Creating account...
                  </Text>
                </View>
              ) : (
                <Text className="text-slate-950 font-bold text-base tracking-wide">
                  Create MY_medi Account
                </Text>
              )}
            </TouchableOpacity>

            {/* Verification Note */}
            <View className="mt-4 flex-row items-center justify-center">
              <View className="w-2 h-2 rounded-full bg-emerald-400 mr-2" />
              <Text className="text-slate-400 text-xs">
                We’ll email you a code to verify your account
              </Text>
            </View>

            {/* Divider */}
            <View className="h-[1px] bg-slate-800 my-5" />

            {/* Sign In Link */}
            <View className="flex-row justify-center items-center">
              <Text className="text-slate-400 text-sm">Already have an account? </Text>
              <Link href="/sign-in" asChild>
                <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}>
                  <Text className="text-teal-300 font-bold text-sm">Sign In</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}