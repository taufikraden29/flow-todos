<script>
    import AuthForm from '$lib/components/AuthForm.svelte';
    import { browser } from '$app/environment';
    import { goto } from '$app/navigation';
    import { user, isAuthenticated, authActions } from '$lib/stores/authStore';
    import { onMount } from 'svelte';
    import { get } from 'svelte/store';

    onMount(async () => {
        if (browser) {
            // Check authentication status
            await authActions.checkSession();
            
            // If user is already authenticated, redirect to main app
            const currentIsAuthenticated = get(isAuthenticated);
            const currentUser = get(user);
            if (currentIsAuthenticated && currentUser) {
                await goto('/');
            }
        }
    });
</script>

<div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
    <AuthForm />
</div>