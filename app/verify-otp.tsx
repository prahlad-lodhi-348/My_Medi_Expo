import { useAuth } from '@/context/AuthContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function VerifyOtp() {
  const params = useLocalSearchParams<{ email?: string | string[] }>();
  const email = Array.isArray(params.email) ? params.email[0] ?? '' : params.email ?? '';
  const [otp, setOtp] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [secondsUntilResend, setSecondsUntilResend] = useState(60);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const { verifyEmailOtp, resendEmailOtp } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (secondsUntilResend === 0) return;
    const timer = setTimeout(() => {
      setSecondsUntilResend((seconds) => seconds - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [secondsUntilResend]);

  const handleVerify = async (): Promise<void> => {
    setErrorMessage(null);
    if (!email) {
      setErrorMessage('Sign up again to request a verification code.');
      return;
    }
    if (!/^\d{6}$/.test(otp)) {
      setErrorMessage('Enter the six-digit code from your email.');
      return;
    }

    setLoading(true);
    try {
      await verifyEmailOtp(email, otp);
      Alert.alert('Email verified', 'Your account is ready. Please sign in.', [
        { text: 'Continue', onPress: () => router.replace('/sign-in') },
      ]);
    } catch (error: unknown) {
      console.error('Email OTP verification error:', error);
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not verify the code. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async (): Promise<void> => {
    setErrorMessage(null);
    if (!email) {
      setErrorMessage('Sign up again to request a verification code.');
      return;
    }

    setResending(true);
    try {
      await resendEmailOtp(email);
      setSecondsUntilResend(60);
      Alert.alert(
        'Check your email',
        'If your account is awaiting verification, a new code has been sent.'
      );
    } catch (error: unknown) {
      console.error('Resend email OTP error:', error);
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not resend the code. Please try again.'
      );
    } finally {
      setResending(false);
    }
  };

  const busy = loading || resending;

  return (
    <View className="flex-1 bg-slate-950">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          keyboardShouldPersistTaps="handled"
          className="px-6 py-10"
        >
          <View className="mb-7">
            <Text className="text-teal-200 text-xs font-bold tracking-widest uppercase mb-4">
              MY_medi Dose Tracker
            </Text>
            <Text className="text-white text-4xl font-bold tracking-tight">
              Verify your email
            </Text>
            <Text className="text-slate-300 text-base mt-2 leading-6">
              Enter the six-digit code we sent to {email || 'your email address'}.
            </Text>
          </View>

          <View className="bg-slate-900/90 border border-slate-800 p-6 rounded-[30px]">
            {errorMessage ? (
              <View className="mb-4 bg-rose-500/15 border border-rose-500/40 rounded-2xl px-4 py-3">
                <Text className="text-rose-200 text-sm font-medium">{errorMessage}</Text>
              </View>
            ) : null}

            <Text className="text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2 ml-1">
              Verification code
            </Text>
            <TextInput
              className="bg-slate-950/80 text-white px-4 py-4 rounded-2xl text-2xl text-center tracking-[8px] border border-slate-800 mb-5"
              placeholder="000000"
              placeholderTextColor="#64748b"
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              maxLength={6}
              editable={!busy}
              value={otp}
              onChangeText={(value) => {
                setOtp(value.replace(/\D/g, '').slice(0, 6));
                if (errorMessage) setErrorMessage(null);
              }}
              onSubmitEditing={handleVerify}
            />

            <TouchableOpacity
              onPress={handleVerify}
              disabled={busy}
              activeOpacity={0.85}
              className={`py-4 rounded-2xl items-center flex-row justify-center ${
                busy ? 'bg-teal-600/60' : 'bg-teal-500 active:bg-teal-400'
              }`}
            >
              {loading ? (
                <View className="flex-row items-center gap-2.5">
                  <ActivityIndicator color="#042f2e" size="small" />
                  <Text className="text-slate-950 font-bold text-base">Verifying code...</Text>
                </View>
              ) : (
                <Text className="text-slate-950 font-bold text-base tracking-wide">
                  Verify email
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleResend}
              disabled={busy || secondsUntilResend > 0}
              className="py-4 items-center"
            >
              <Text
                className={`font-semibold ${
                  busy || secondsUntilResend > 0 ? 'text-slate-500' : 'text-teal-300'
                }`}
              >
                {resending
                  ? 'Sending code...'
                  : secondsUntilResend > 0
                    ? `Resend code in ${secondsUntilResend}s`
                    : 'Resend code'}
              </Text>
            </TouchableOpacity>

            <View className="h-[1px] bg-slate-800 my-2" />
            <View className="flex-row justify-center items-center mt-3">
              <Text className="text-slate-400 text-sm">Entered the wrong email? </Text>
              <TouchableOpacity onPress={() => router.back()} disabled={busy}>
                <Text className="text-teal-300 font-bold text-sm">Change email</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
