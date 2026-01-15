// A simple utility to simulate platform detection for the web-based environment.
// In a real Capacitor/React Native app, this would use the platform's specific APIs.

type Platform = 'ios' | 'android' | 'web';

let detectedPlatform: Platform | null = null;

export const getPlatform = (): Platform => {
    if (detectedPlatform) {
        return detectedPlatform;
    }

    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;

    // iOS detection is more specific, so we check for it.
    if (/iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream) {
        detectedPlatform = 'ios';
        return 'ios';
    }

    // For this web-based simulation, we default to 'android' for any non-iOS environment.
    // This allows the Google Fit connection flow to be visible and testable on desktop browsers.
    // An actual Android device will also correctly be identified here.
    detectedPlatform = 'android';
    return 'android';
};
