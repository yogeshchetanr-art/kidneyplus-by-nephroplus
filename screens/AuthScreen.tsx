import React, { useState, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { SparklesIcon, GoogleIcon, EyeIcon, EyeSlashIcon } from '../components/icons';

// E.164 formatting function as requested
const e164 = (raw: string) => {
  const digits = raw.replace(/\D/g, '');
  // if user typed 10 digits, assume India
  const withCc = digits.length === 10 ? `+91${digits}` :
                 digits.startsWith('91') ? `+${digits}` :
                 `+${digits}`;
  return withCc;
};


const AuthScreen: React.FC = () => {
    const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
    // Using a tri-state authMode instead of isSignUp boolean to handle reset flow
    const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'reset'>('signin');
    const [showPassword, setShowPassword] = useState(false);
    
    // Form states - use refs for uncontrolled inputs to prevent cursor jumping
    const fullNameInputRef = useRef<HTMLInputElement>(null);
    const emailInputRef = useRef<HTMLInputElement>(null);
    const passwordInputRef = useRef<HTMLInputElement>(null);
    const phoneInputRef = useRef<HTMLInputElement>(null);
    const otpInputRef = useRef<HTMLInputElement>(null);
    const [phone, setPhone] = useState(''); // Stores the full E.164 number for verification

    // UI/Flow states
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const [otpSent, setOtpSent] = useState(false);

    const APP_URL = "https://kidneyplusbynephroplus-231544693385.us-west1.run.app";

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        const email = emailInputRef.current?.value?.trim() || '';
        const password = passwordInputRef.current?.value || '';
        const fullName = fullNameInputRef.current?.value?.trim() || '';

        if (!email || !password || (authMode === 'signup' && !fullName)) {
            setError("Please fill in all required fields.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
        }

        setLoading(true);

        try {
            if (authMode === 'signup') {
                const { data, error: signUpError } = await supabase.auth.signUp({
                    email,
                    password,
                    options: { 
                        emailRedirectTo: APP_URL,
                        data: {
                            full_name: fullName
                        }
                    },
                });
                if (signUpError) throw signUpError;
                
                if (data.user && data.user.identities && data.user.identities.length === 0) {
                    setMessage("This email is already registered. Please sign in.");
                    setAuthMode('signin'); 
                } else {
                    setMessage("Account created! Please check your email to confirm, then sign in.");
                    setAuthMode('signin'); 
                    // Clear password field for security and better UX
                    if (passwordInputRef.current) passwordInputRef.current.value = '';
                }
            } else {
                const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
                if (signInError) throw signInError;
            }
        } catch (err: any) {
            console.error("Auth Error:", err);
            
            // Map common Supabase errors to user-friendly messages
            const errorMsg = err.message || "";
            
            if (errorMsg.includes("Invalid login credentials")) {
                setError("Incorrect email or password. Please check your credentials and try again.");
            } else if (errorMsg.includes("Email not confirmed")) {
                setError("Your email has not been confirmed. Please check your inbox for the confirmation link.");
            } else if (errorMsg.includes("Database error saving new user")) {
                setError("System is busy. Please try signing up again in a moment.");
            } else if (errorMsg.includes("Rate limit exceeded")) {
                setError("Too many attempts. Please wait a few minutes and try again.");
            } else {
                setError(err.error_description || err.message || "An unexpected authentication error occurred.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        const email = emailInputRef.current?.value?.trim() || '';
        
        if (!email) {
            setError("Please enter your email address.");
            return;
        }

        setLoading(true);

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: APP_URL,
            });
            if (error) throw error;
            setMessage("Password reset link sent to your email. Please check your inbox.");
        } catch (err: any) {
            setError(err.message || "Could not send reset link. Please verify the email address.");
        } finally {
            setLoading(false);
        }
    };
    
    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        const rawPhone = phoneInputRef.current?.value || '';
        const formattedPhone = e164(rawPhone);

        if (!/^\+[1-9]\d{1,14}$/.test(formattedPhone)) {
            setError("Invalid phone number format. Please enter a valid 10-digit number.");
            return;
        }

        setPhone(formattedPhone);
        setLoading(true);

        try {
            console.log(`Requesting OTP for phone number: ${formattedPhone}`);
            const { data, error } = await supabase.auth.signInWithOtp({
                phone: formattedPhone,
                options: { channel: 'sms', shouldCreateUser: true }
            });
            
            if (error) throw error;
            
            setOtpSent(true);
            setMessage("We've sent an OTP to your phone. Please enter it below.");
        } catch (err: any) {
            console.error('OTP Send Error:', err);
            let errorMessage = err.message || 'An unknown error occurred.';
            if (errorMessage.includes("Invalid phone number format")) {
                errorMessage = "Invalid phone number format. Ensure it includes the correct country code.";
            } else if (errorMessage.includes("Error sending confirmation OTP")) {
                errorMessage = "Could not send OTP. Please try again later or use email sign-in.";
            }
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        const otp = otpInputRef.current?.value || '';
        if (!otp || otp.length < 6) {
            setError("Please enter the 6-digit OTP code.");
            return;
        }

        setLoading(true);

        try {
            console.log(`Verifying OTP for phone: ${phone} with token: ${otp}`);
            const { data, error } = await supabase.auth.verifyOtp({ phone, token: otp, type: 'sms' });
            if (error) throw error;
            console.log('Login successful. Data:', data);
        } catch (err: any) {
            console.error('OTP Verification Error:', err);
            setError(err.message || "Failed to verify OTP. Please check the code and try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setLoading(true);
        setError(null);
        
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: APP_URL,
                queryParams: { prompt: 'select_account' }
            }
        });
        
        if (error) {
            setError(error.message);
            setLoading(false);
        }
    };
    
    const resetFormState = () => {
        setError(null);
        setMessage(null);
        if (fullNameInputRef.current) fullNameInputRef.current.value = '';
        if (emailInputRef.current) emailInputRef.current.value = '';
        if (passwordInputRef.current) passwordInputRef.current.value = '';
        if (phoneInputRef.current) phoneInputRef.current.value = '';
        if (otpInputRef.current) otpInputRef.current.value = '';
        setPhone('');
        setOtpSent(false);
        setShowPassword(false);
    };

    const EmailAuthForm = () => {
        if (authMode === 'reset') {
            return (
                <form onSubmit={handleResetPassword} className="space-y-6">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-text-secondary">Email address</label>
                        <div className="mt-1">
                            <input id="email" name="email" type="email" autoComplete="email" required ref={emailInputRef}
                                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm text-gray-900" />
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-primary-light">
                        {loading ? 'Sending...' : 'Send Reset Link'}
                    </button>
                    <button type="button" onClick={() => { setAuthMode('signin'); resetFormState(); }} className="w-full flex justify-center py-2 px-4 text-sm font-medium text-primary hover:text-primary-dark">
                        Back to Sign In
                    </button>
                </form>
            );
        }

        return (
            <form onSubmit={handleEmailAuth} className="space-y-6">
                {authMode === 'signup' && (
                     <div>
                        <label htmlFor="full_name" className="block text-sm font-medium text-text-secondary">Full Name</label>
                        <div className="mt-1">
                            <input id="full_name" name="full_name" type="text" autoComplete="name" required ref={fullNameInputRef}
                                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm text-gray-900" />
                        </div>
                    </div>
                )}
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-text-secondary">Email address</label>
                    <div className="mt-1">
                        <input id="email" name="email" type="email" autoComplete="email" required ref={emailInputRef}
                            className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm text-gray-900" />
                    </div>
                </div>
                <div>
                    <div className="flex justify-between items-center">
                        <label htmlFor="password" className="block text-sm font-medium text-text-secondary">Password</label>
                        {authMode === 'signin' && (
                            <button type="button" onClick={() => { setAuthMode('reset'); resetFormState(); }} className="text-xs text-primary hover:underline">
                                Forgot your password?
                            </button>
                        )}
                    </div>
                    <div className="mt-1 relative">
                        <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={authMode === 'signup' ? "new-password" : "current-password"} required minLength={6} ref={passwordInputRef}
                            className="appearance-none block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm text-gray-900" />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                        >
                            {showPassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
                <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-primary-light">
                    {loading ? 'Processing...' : (authMode === 'signup' ? 'Sign Up' : 'Sign In')}
                </button>
            </form>
        );
    };
    
    const PhoneAuthForm = () => (
        !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
                <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-text-secondary">Phone number</label>
                    <div className="mt-1">
                        <input id="phone" name="phone" type="tel" autoComplete="tel" required ref={phoneInputRef}
                            className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm text-gray-900"
                            placeholder="e.g., 9876543210" />
                    </div>
                </div>
                <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-primary-light">
                    {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
            </form>
        ) : (
             <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div>
                    <label htmlFor="otp" className="block text-sm font-medium text-text-secondary">One-Time Password (OTP)</label>
                    <div className="mt-1">
                        <input id="otp" name="otp" type="text" inputMode="numeric" autoComplete="one-time-code" required maxLength={6} ref={otpInputRef}
                            className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm text-gray-900"
                            placeholder="6-digit code" />
                    </div>
                </div>
                <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-primary-light">
                    {loading ? 'Verifying...' : 'Verify OTP & Sign In'}
                </button>
                 <div className="text-center">
                    <button type="button" onClick={() => { setOtpSent(false); setError(null); setMessage(null); }} className="text-sm font-medium text-primary hover:underline">Change number</button>
                </div>
            </form>
        )
    );

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-white p-8 rounded-2xl shadow-lg">
                    <div className="text-center mb-8">
                        <img 
                            src="https://raw.githubusercontent.com/yogeshchetanr-art/Kidneyplus_branding/4a4982d3386972a51a7f57bf9b57fbfaa8ed6f38/Final%20logo.png" 
                            alt="KidneyPlus Logo" 
                            className="h-52 w-auto mx-auto mb-2 object-contain"
                        />
                        <p className="text-text-secondary text-sm">
                            {authMethod === 'phone'
                                ? 'Sign in with your phone number.'
                                : authMode === 'signup' ? 'Create an account to get started.' 
                                : authMode === 'reset' ? 'Enter your email to reset password.' 
                                : 'Welcome back! Please sign in.'}
                        </p>
                    </div>

                    <div className="space-y-6">
                        {authMode !== 'reset' && (
                            <button type="button" onClick={handleGoogleSignIn} disabled={loading}
                                className="w-full flex justify-center items-center py-2.5 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-text-primary bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50">
                                <GoogleIcon className="w-5 h-5 mr-3" />
                                {authMode === 'signup' && authMethod === 'email' ? 'Sign up with Google' : 'Sign in with Google'}
                            </button>
                        )}
                        
                        {authMode !== 'reset' && (
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300" /></div>
                                <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">Or</span></div>
                            </div>
                        )}

                        {authMethod === 'email' ? <EmailAuthForm /> : <PhoneAuthForm />}
                        
                        {error && <p className="text-sm text-red-600 text-center mt-4">{error}</p>}
                        {message && <p className="text-sm text-green-600 text-center mt-4">{message}</p>}
                    </div>
                    
                    <div className="mt-6 text-center text-sm space-y-2">
                        {authMethod === 'email' && authMode !== 'reset' && (
                            <p>{authMode === 'signup' ? 'Already have an account?' : "Don't have an account?"}{' '}
                                <button onClick={() => { setAuthMode(authMode === 'signup' ? 'signin' : 'signup'); resetFormState(); }} className="font-medium text-primary hover:text-primary-dark">
                                    {authMode === 'signup' ? 'Sign In' : 'Sign Up'}
                                </button>
                            </p>
                        )}
                        {authMode !== 'reset' && (
                            <p>
                                <button onClick={() => { setAuthMethod(authMethod === 'email' ? 'phone' : 'email'); resetFormState(); setAuthMode('signin'); }} className="font-medium text-primary hover:text-primary-dark">
                                    {authMethod === 'email' ? 'Sign in with Phone' : 'Sign in with Email'}
                                </button>
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthScreen;