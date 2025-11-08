import { writable, get } from 'svelte/store';
import { account } from '$lib/appwrite';

/**
 * @typedef {Object} User
 * @property {string} $id
 * @property {string} email
 * @property {string} name
 * @property {Record<string, any>} [prefs]
 */

// State stores
export const user = writable(/** @type {User | null} */(null));
export const isAuthenticated = writable(false);
export const isAuthLoading = writable(true);
export const authError = writable(/** @type {string | null} */(null));

// Actions
export const authActions = {
    // Check current session on app load
    async checkSession() {
        isAuthLoading.set(true);
        authError.set(null);

        try {
            const currentAccount = /** @type {User} */ (await account.get());
            user.set(currentAccount);
            isAuthenticated.set(true);
        } catch (err) {
            const error = /** @type {Error & { code?: string }} */ (err);
            console.log('No active session:', error);
            
            // Clear user data if unauthorized
            if (error.code === '401' || error.message.includes('401')) {
                user.set(null);
                isAuthenticated.set(false);
            } else {
                user.set(null);
                isAuthenticated.set(false);
            }
        } finally {
            isAuthLoading.set(false);
        }
    },

    /**
     * @param {string} email
     * @param {string} password
     */
    // Sign in with email and password
    async signIn(email, password) {
        isAuthLoading.set(true);
        authError.set(null);

        try {
            await account.createEmailPasswordSession(email, password);

            const currentAccount = /** @type {User} */ (await account.get());
            user.set(currentAccount);
            isAuthenticated.set(true);

            return currentAccount;
        } catch (err) {
            const error = /** @type {Error} */ (err);
            authError.set(error.message);
            console.error('Sign in error:', err);
            throw err;
        } finally {
            isAuthLoading.set(false);
        }
    },

    /**
     * @param {string} email
     * @param {string} password
     * @param {string} name
     */
    // Sign up with email and password
    async signUp(email, password, name) {
        isAuthLoading.set(true);
        authError.set(null);

        try {
            const response = await account.create('unique()', email, password, name);
            await account.createEmailPasswordSession(email, password);

            const currentAccount = /** @type {User} */ (await account.get());
            user.set(currentAccount);
            isAuthenticated.set(true);

            return response;
        } catch (err) {
            const error = /** @type {Error} */ (err);
            authError.set(error.message);
            console.error('Sign up error:', err);
            throw err;
        } finally {
            isAuthLoading.set(false);
        }
    },

    // Sign out
    async signOut() {
        isAuthLoading.set(true);
        authError.set(null);

        try {
            // Hapus session current
            await account.deleteSession('current');

            // Clear local state
            user.set(null);
            isAuthenticated.set(false);

            console.log('Logout successful');

        } catch (err) {
            const error = /** @type {Error} */ (err);
            authError.set(error.message);
            console.error('Sign out error:', err);

            // Even if there's an error, clear local state
            user.set(null);
            isAuthenticated.set(false);

            throw err;
        } finally {
            isAuthLoading.set(false);
        }
    },

    // Reset password
    /**
     * @param {string} email
     */
    async resetPassword(email) {
        isAuthLoading.set(true);
        authError.set(null);

        try {
            await account.createRecovery(email, `${window.location.origin}/reset-password`);
        } catch (err) {
            const error = /** @type {Error} */ (err);
            authError.set(error.message);
            console.error('Password reset error:', err);
            throw err;
        } finally {
            isAuthLoading.set(false);
        }
    }
};