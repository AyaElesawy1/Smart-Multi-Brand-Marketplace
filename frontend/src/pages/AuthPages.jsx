import React, { useState, useEffect, useRef } from 'react';
import mixoraImage from '../images/mixora.png';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { errMsg } from '../utils/api';
import { btnPrimary, inputCls, labelCls, ErrorBox } from '../components/ui';


// email validation
const isValidEmail = (email) => {
    if (typeof email !== 'string' || email.length > 254) return false;
    const value = email.trim();
    const parts = value.split('@');
    if (parts.length !== 2) return false;
    const [local, domain] = parts;
    if (
        !local ||
        local.length > 64 ||
        local.startsWith('.') ||
        local.endsWith('.') ||
        local.includes('..') ||
        domain.includes('..')) {
        return false;}
    const regex =/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
    return regex.test(value);
};

// phone validation
const isValidPhone = (phone) => {
    if (!phone) return true;
    return /^01[0125][0-9]{8}$/.test(phone);};

const authInput = `${inputCls}
    !rounded-xl !py-3.5 !px-4 !border-outline-variant/60
    focus:!border-primary focus:!ring-2 focus:!ring-primary/10
    transition-all duration-200 bg-surface-container-lowest`;

const authLabel = `${labelCls}
    !mb-2 !text-on-surface font-medium`;

const authButton = `${btnPrimary}
    !rounded-xl !py-4 !font-semibold tracking-wide
    !shadow-md hover:!shadow-lg transition-all duration-300
    disabled:!opacity-60`;

function ArrowIcon({ className = '' }) {
    return (<svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" /> </svg>);
}

function GoogleSignInButton({ onCredential, disabled }) {
    const buttonRef = useRef(null);
    const callbackRef = useRef(onCredential);
    useEffect(() => {
        callbackRef.current = onCredential;
    }, [onCredential]);
    useEffect(() => {
        const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
        if (!clientId || !buttonRef.current) return;
        let cancelled = false;
        const renderGoogleButton = () => {
            if (
                cancelled ||
                !buttonRef.current ||
                !window.google?.accounts?.id) {
                return;}
            buttonRef.current.innerHTML = '';
            window.google.accounts.id.initialize({
                client_id: clientId,
                callback: (response) => {
                    if (response.credential) {
                        callbackRef.current(response.credential);}},});
            window.google.accounts.id.renderButton(buttonRef.current, {
                type: 'standard',
                theme: 'outline',
                size: 'large',
                text: 'continue_with',
                shape: 'rectangular',
                locale: 'en',
                width: Math.min(buttonRef.current.offsetWidth || 350, 400), logo_alignment: 'left',});};
        let script = document.querySelector('script[src^="https://accounts.google.com/gsi/client"]');
        if (script && window.google?.accounts?.id) {
            renderGoogleButton();
            return;}
        if (!script) {
            script = document.createElement('script');
            script.src = 'https://accounts.google.com/gsi/client?hl=en';
            script.async = true;
            script.defer = true;
            document.head.appendChild(script);}
        const handleLoad = () => {
            script.dataset.loaded = 'true';
            renderGoogleButton();};
        script.addEventListener('load', handleLoad);
        if (script.dataset.loaded === 'true') {
            renderGoogleButton();}
        return () => {
            cancelled = true;
            script.removeEventListener('load', handleLoad);};}, []);
    return (
        <div className="w-full">
            <div
                ref={buttonRef}
                className={`w-full flex justify-center ${
                    disabled ? 'pointer-events-none opacity-50' : ''
                }`}/>
            {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
                <p className="text-center text-xs text-red-500 mt-2">
                    Google Sign-In is not configured.
                </p>)}
        </div>);
}
function AuthVisual() {
    return (
        <aside className="hidden lg:block relative min-h-full overflow-hidden bg-primary rounded-tr-[180px] rounded-br-[180px]">
            <img
                src={mixoraImage}
                alt="MIXORA - The art of your style"
                className="absolute inset-0 w-full h-full object-cover object-left"
            />
        </aside>);
}
function AuthShell({
    eyebrow,
    title,
    subtitle,
    children,
    footer,}) {
    return (
        <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-[0.95fr_1.05fr] bg-surface">
            <AuthVisual />
            <main className="flex items-center justify-center px-5 py-10 sm:px-8 lg:px-12 xl:px-16">
                <div className="w-full max-w-[490px]">
                    <Link
                        to="/"
                        className="lg:hidden flex items-center justify-center gap-2 mb-10">
                        <span className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center font-headline-md text-xl">
                            M
                        </span>
                        <span className="font-headline-md text-xl tracking-[0.16em] text-primary">
                            MIXORA
                        </span>
                    </Link>
                    <div className="mb-8">
                        {eyebrow && (
                            <p className="font-label-sm uppercase tracking-[0.2em] text-secondary mb-3">
                                {eyebrow}
                            </p>)}
                        <h1 className="font-headline-lg-mobile md:font-headline-md text-headline-lg-mobile md:text-headline-md text-primary leading-tight mb-3">
                            {title}
                        </h1>
                        <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed max-w-md">
                            {subtitle}
                        </p>
                    </div>
                    <div className="bg-surface-container-lowest rounded-[1.75rem] border border-outline-variant/30 shadow-[0_12px_45px_rgba(40,32,24,0.055)] p-6 sm:p-8">
                        {children}
                    </div>
                    <div className="mt-7 text-center font-body-sm text-on-surface-variant">
                        {footer}
                    </div>
                </div>
            </main>
        </div>);
}
const landingFor = (user, from) =>
    user?.role === 'brandAdmin'
        ? '/brand/dashboard'
        : from || '/';
function OrDivider() {
    return (
        <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-outline-variant/50" />
            <span className="px-4 text-xs uppercase tracking-widest text-on-surface-variant/60">
                Or continue with
            </span>
            <div className="flex-grow border-t border-outline-variant/50" />
        </div>);
}
export function SignInPage() {
    const {
        login,
        googleLogin,
        isAuthenticated,
        user,
        loading} = useAuth();
    const { showToast } = useStore();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from;
    const [form, setForm] = useState({
        email: '',
        password: '',});
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    if (!loading && isAuthenticated) {
        return <Navigate to={landingFor(user, from)} replace />;}
    const submit = async (e) => {
        e.preventDefault();
        setError('');
        if (!isValidEmail(form.email)) {
            return setError('Please enter a valid email address.');}
        if (!form.password) {
            return setError('Please enter your password.');}
        setSubmitting(true);
        try {
            const data = await login(
                form.email.trim().toLowerCase(),
                form.password);
             if (data.success) {
                showToast(
                    `Welcome back, ${data.user.name.split(' ')[0]}.`,
                    'success');
                navigate(landingFor(data.user, from), {
                    replace: true});
            } 
            else {
                setError(data.message || 'Sign in failed.');}} 
        catch (err) {
            setError(errMsg(err, 'Sign in failed.'));} 
        finally {
            setSubmitting(false);}
};

    const handleGoogleCredential = async (credential) => {
        if (submitting) return;
        setError('');
        setSubmitting(true);
        try {
            const data = await googleLogin(credential);
            if (data.success) {
                showToast('Signed in with Google successfully.', 'success');
                navigate(landingFor(data.user, from), {
                    replace: true});} 
            else {
                setError(data.message || 'Google sign-in failed.');}} 
        catch (err) {
            setError(errMsg(err, 'Google sign-in failed.'));} 
        finally {
            setSubmitting(false);}
    };
    return (
        <AuthShell
            eyebrow="Welcome to MIXORA"
            title="Welcome back."
            subtitle="Sign in to continue exploring your style and everything waiting for you at MIXORA."
            footer={
                <>
                    Don't have an account?{' '}
                    <Link
                        to="/signup"
                        className="font-semibold text-primary hover:text-secondary transition-colors underline underline-offset-4">
                        Create an account
                    </Link>
                </>
            }>
            <form onSubmit={submit} className="space-y-6">
                <GoogleSignInButton
                    onCredential={handleGoogleCredential}
                    disabled={submitting}
                />
                <OrDivider />
                <ErrorBox message={error} />
                <div>
                    <label className={authLabel} htmlFor="email">
                        Email address
                    </label>
                    <input
                        id="email"
                        type="email"
                        required
                        maxLength={254}
                        placeholder="name@example.com"
                        autoComplete="email"
                        className={authInput}
                        value={form.email}
                        onChange={(e) =>
                            setForm({ ...form, email: e.target.value })}/>
                </div>
                <div>
                    <label className={authLabel} htmlFor="password">
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        required
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        className={authInput}
                        value={form.password}
                        onChange={(e) =>
                            setForm({ ...form, password: e.target.value })}/>
                </div>
                <button
                    type="submit"
                    disabled={submitting}
                    className={`${authButton} w-full flex items-center justify-center gap-3 group`}>
                    <span>
                        {submitting ? 'Signing in...' : 'Sign In'}
                    </span>
                    {!submitting && (
                        <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />)}
                </button>
                <p className="text-center text-xs text-on-surface-variant/65 leading-relaxed">
                    By continuing, you agree to explore MIXORA responsibly.
                </p>
            </form>
        </AuthShell>);
}
export function SignUpPage() {
    const {
        register,
        verifyRegistrationOTP,
        resendRegistrationOTP,
        googleLogin,
        isAuthenticated,
        user,
        loading} = useAuth();
    const { showToast } = useStore();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirm: '',});
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState('register');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [countdown, setCountdown] = useState(0);
    useEffect(() => {
        if (countdown <= 0) return;
        const timer = setTimeout(() => {
            setCountdown((current) => Math.max(0, current - 1));
        }, 1000);
        return () => clearTimeout(timer);
    }, [countdown]);
    if (!loading && isAuthenticated) {
        return <Navigate to={landingFor(user)} replace />;}
    const set = (key) => (e) => {
        setForm({
            ...form,
            [key]: e.target.value});
    };
    const handlePhoneChange = (e) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 11);
        setForm({
            ...form,
            phone: value});
    };
    const submit = async (e) => {
        e.preventDefault();
        setError('');
        if (!form.name.trim()) {
            return setError('Please enter your full name.');
        }
        if (!isValidEmail(form.email)) {
            return setError(
                'Please enter a valid email address, such as name@gmail.com.');
        }
        if (!isValidPhone(form.phone)) {
            return setError(
                'Phone number must be 11 digits and start with 010, 011, 012 or 015.');
        }
        if (form.password.length < 8) {
            return setError('Password must be at least 8 characters.');
        }
        if (form.password !== form.confirm) {
            return setError('Passwords do not match.');
        }
        setSubmitting(true);
        try {
            const data = await register({
                name: form.name.trim(),
                email: form.email.trim().toLowerCase(),
                password: form.password,
                phone: form.phone || undefined,});
            if (data.success) {
                setStep('otp');
                setOtp('');
                setCountdown(60);
                showToast('Verification code sent to your email.', 'success');} 
            else {
                setError(data.message || 'Could not start registration.');}} 
        catch (err) {
            setError(errMsg(err, 'Could not create your account.'));} 
        finally {
            setSubmitting(false);}
    };
    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setError('');
        if (!/^\d{6}$/.test(otp)) {
            return setError('Please enter the 6-digit verification code.');}
        setSubmitting(true);
        try {
            const data = await verifyRegistrationOTP(form.email.trim().toLowerCase(), otp);
            if (data.success) {
                showToast(
                    'Your MIXORA account has been created successfully.',
                    'success');
                navigate(landingFor(data.user), {
                    replace: true});} 
            else {
                setError(data.message || 'Invalid verification code.');}} 
        catch (err) {
            setError(errMsg(err, 'Could not verify the code.'));} 
        finally {
            setSubmitting(false);}
    };
    const handleResendOTP = async () => {
        if (countdown > 0 || submitting) return;
        setError('');
        setSubmitting(true);
        try {
            const data = await resendRegistrationOTP(
                form.email.trim().toLowerCase());
            if (data.success) {
                setCountdown(60);
                setOtp('');
                showToast('A new verification code has been sent.', 'success');} 
            else {
                setError(data.message || 'Could not resend the code.');}} 
        catch (err) {
            setError(errMsg(err, 'Could not resend the code.'));} 
        finally {
            setSubmitting(false);}
    };
    const handleGoogleCredential = async (credential) => {
        if (submitting) return;
        setError('');
        setSubmitting(true);
        try {
            const data = await googleLogin(credential);
            if (data.success) {
                showToast('Your MIXORA account is ready.', 'success');
                navigate(landingFor(data.user), {
                    replace: true});} 
            else {
                setError(data.message || 'Google sign-in failed.');}} 
        catch (err) {
            setError(errMsg(err, 'Google sign-in failed.'));} 
        finally {
            setSubmitting(false);}
    };
    if (step === 'otp') {
        return (
            <AuthShell
                eyebrow="Email Verification"
                title="Check your inbox."
                subtitle="We've sent a 6-digit verification code to your email address. Enter it below to complete your MIXORA registration."
                footer={
                    <>
                        Changed your mind?{' '}
                        <button
                            type="button"
                            onClick={() => {
                                setStep('register');
                                setError('');
                            }}
                            className="font-semibold text-primary hover:text-secondary underline underline-offset-4"
                        >
                            Back to registration
                        </button>
                    </>}>
                <form onSubmit={handleVerifyOTP} className="space-y-6">
                    <ErrorBox message={error} />
                    <div className="text-center">
                        <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                className="w-7 h-7">
                                <rect x="3" y="5" width="18" height="14" rx="2" />
                                <path d="m3 7 9 6 9-6" />
                            </svg>
                        </div>
                        <p className="text-sm text-on-surface-variant">
                            Verification code sent to
                        </p>
                        <p className="font-semibold text-primary mt-1 break-all">
                            {form.email.trim().toLowerCase()}
                        </p>
                    </div>
                    <div>
                        <label className={authLabel} htmlFor="otp">
                            Verification Code
                        </label>
                        <input
                            id="otp"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            required
                            placeholder="000000"
                            className={`${authInput} text-center !text-2xl !tracking-[0.6em] font-semibold`}
                            value={otp}
                            onChange={(e) => {
                                setOtp(
                                    e.target.value.replace(/\D/g, '').slice(0, 6)
                                );
                            }}/>
                        <p className="mt-2 text-xs text-on-surface-variant/70 text-center">
                            The code expires after 5 minutes.
                        </p>
                    </div>
                    <button
                        type="submit"
                        disabled={submitting || otp.length !== 6}
                        className={`${authButton} w-full flex items-center justify-center gap-3`}>
                        {submitting ? 'Verifying...' : 'Verify & Create Account'}
                        {!submitting && (
                            <ArrowIcon className="w-4 h-4" />)}
                    </button>
                    <div className="text-center text-sm">
                        <span className="text-on-surface-variant">
                            Didn't receive the code?{' '}
                        </span>
                        {countdown > 0 ? (
                            <span className="font-semibold text-primary">
                                Resend in {countdown}s
                            </span>) : (
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={handleResendOTP}
                                className="font-semibold text-primary hover:text-secondary underline underline-offset-4 disabled:opacity-50">
                                Resend code
                            </button>)}
                    </div>
                </form>
            </AuthShell>);
    }
    return (
        <AuthShell
            eyebrow="Join MIXORA"
            title="Create your account."
            subtitle="A few details are all it takes to start discovering your next favourite look."
            footer={
                <>
                    Already have an account?{' '}
                    <Link
                        to="/signin"
                        className="font-semibold text-primary hover:text-secondary transition-colors underline underline-offset-4"
                    >
                        Sign in
                    </Link>
                </>
            }>
            <form onSubmit={submit} className="space-y-5">

                <GoogleSignInButton
                    onCredential={handleGoogleCredential}
                    disabled={submitting}
                />
                <OrDivider />
                <ErrorBox message={error} />
                <div>
                    <label className={authLabel} htmlFor="name">
                        Full name
                    </label>
                    <input
                        id="name"
                        required
                        maxLength={100}
                        placeholder="Enter your full name"
                        className={authInput}
                        value={form.name}
                        onChange={set('name')}
                        autoComplete="name"/>
                </div>
                <div>
                    <label className={authLabel} htmlFor="email">
                        Email address
                    </label>
                    <input
                        id="email"
                        type="email"
                        required
                        maxLength={254}
                        placeholder="name@example.com"
                        className={authInput}
                        value={form.email}
                        onChange={set('email')}
                        autoComplete="email"/>
                </div>
                <div>
                    <label className={authLabel} htmlFor="phone">
                        Phone number{' '}
                        <span className="font-normal text-on-surface-variant/60">
                            (optional)
                        </span>
                    </label>
                    <input
                        id="phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={11}
                        placeholder="01xxxxxxxxx"
                        className={authInput}
                        value={form.phone}
                        onChange={handlePhoneChange}
                        autoComplete="tel"/>
                    <p className="mt-2 text-xs text-on-surface-variant/75">
                        Enter 11 digits starting with 010, 011, 012 or 015.
                    </p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label className={authLabel} htmlFor="password">
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            required
                            minLength={8}
                            placeholder="At least 8 characters"
                            className={authInput}
                            value={form.password}
                            onChange={set('password')}
                            autoComplete="new-password"/>
                    </div>
                    <div>
                        <label className={authLabel} htmlFor="confirm">
                            Confirm password
                        </label>
                        <input
                            id="confirm"
                            type="password"
                            required
                            placeholder="Repeat password"
                            className={authInput}
                            value={form.confirm}
                            onChange={set('confirm')}
                            autoComplete="new-password"/>
                    </div>
                </div>
                <button
                    type="submit"
                    disabled={submitting}
                    className={`${authButton} w-full flex items-center justify-center gap-3 group`}>
                    <span>
                        {submitting
                            ? 'Sending verification code...'
                            : 'Continue with Email'}
                    </span>
                    {!submitting && (
                        <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />)}
                </button>
                <p className="text-center text-xs text-on-surface-variant/65 leading-relaxed">
                    Your account will be created after email verification.
                </p>
            </form>
        </AuthShell>);
}