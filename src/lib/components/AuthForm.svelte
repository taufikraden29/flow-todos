<script>
    import { authActions, isAuthLoading, authError } from '$lib/stores/authStore';
    import { onMount } from 'svelte';

    export let mode = 'login'; // 'login' or 'register'

    let email = '';
    let password = '';
    let name = '';
    let confirmPassword = '';
    let showError = false;
    let errorMessage = '';
    let isSubmitting = false;

    // Reset error when mode changes
    $: if (mode) {
        showError = false;
        errorMessage = '';
    }

    // Subscribe to auth errors
    $: $authError, authError;

    onMount(() => {
        // Reset state when component mounts
        showError = false;
        errorMessage = '';
        isSubmitting = false;
    });

    /**
     * @param {SubmitEvent} e
     */
    async function handleSubmit(e) {
        e.preventDefault();
        showError = false;
        isSubmitting = true;

        try {
            if (mode === 'register') {
                // Validate password match
                if (password !== confirmPassword) {
                    throw new Error('Password dan konfirmasi password tidak cocok');
                }

                await authActions.signUp(email, password, name);
                // Success - user will be redirected by parent component
            } else {
                await authActions.signIn(email, password);
                // Success - user will be redirected by parent component
            }
        } catch (err) {
            const error = /** @type {Error} */ (err);
            showError = true;
            errorMessage = error.message || 'Terjadi kesalahan saat proses otentikasi';
            console.error('Auth error:', error);
        } finally {
            isSubmitting = false;
        }
    }



</script>

<div class="w-full max-w-md">
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
        <div class="text-center mb-8">
            <h2 class="text-2xl font-bold text-gray-800 dark:text-white">
                {mode === 'login' ? 'Masuk ke Akun' : 'Buat Akun Baru'}
            </h2>
            <p class="text-gray-600 dark:text-gray-400 mt-2">
                {mode === 'login' 
                  ? 'Masukkan email dan password Anda' 
                  : 'Buat akun untuk mulai menggunakan aplikasi'}
            </p>
        </div>

        <!-- OAuth Buttons -->
        <!-- OAuth buttons temporarily disabled -->
        
        <div class="my-6 flex items-center">
            <div class="flex-1 border-t border-gray-300 dark:border-gray-600"></div>
            <span class="px-4 text-gray-500 dark:text-gray-400 text-sm">Masuk dengan Akun</span>
            <div class="flex-1 border-t border-gray-300 dark:border-gray-600"></div>
        </div>

        <!-- Email/Password Form -->
        <form on:submit|preventDefault={handleSubmit}>
            {#if mode === 'register'}
                <div class="mb-4">
                    <label for="name" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Nama Lengkap
                    </label>
                    <input
                        id="name"
                        type="text"
                        bind:value={name}
                        required
                        class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg 
                               bg-white dark:bg-gray-700 text-gray-800 dark:text-white
                               focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                               transition-colors duration-200"
                        placeholder="Nama Anda"
                    />
                </div>
            {/if}

            <div class="mb-4">
                <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    bind:value={email}
                    required
                    class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-gray-700 text-gray-800 dark:text-white
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           transition-colors duration-200"
                    placeholder="email@example.com"
                />
            </div>

            <div class="mb-4">
                <label for="password" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Password
                </label>
                <input
                    id="password"
                    type="password"
                    bind:value={password}
                    required
                    minlength="6"
                    class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-gray-700 text-gray-800 dark:text-white
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           transition-colors duration-200"
                    placeholder="Password Anda"
                />
            </div>

            {#if mode === 'register'}
                <div class="mb-6">
                    <label for="confirmPassword" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Konfirmasi Password
                    </label>
                    <input
                        id="confirmPassword"
                        type="password"
                        bind:value={confirmPassword}
                        required
                        minlength="6"
                        class="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg 
                               bg-white dark:bg-gray-700 text-gray-800 dark:text-white
                               focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                               transition-colors duration-200"
                        placeholder="Ulangi password"
                    />
                </div>
            {/if}

            {#if showError}
                <div class="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg text-sm">
                    {errorMessage}
                </div>
            {/if}

            <button
                type="submit"
                disabled={isSubmitting}
                class="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg
                       font-medium transition-colors duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {#if isSubmitting}
                    <span class="flex items-center justify-center">
                        <i class="fas fa-spinner fa-spin mr-2"></i>
                        Memproses...
                    </span>
                {:else}
                    {mode === 'login' ? 'Masuk' : 'Daftar'}
                {/if}
            </button>

            <div class="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
                {mode === 'login' 
                  ? 'Belum punya akun? ' 
                  : 'Sudah punya akun? '}
                <button
                    type="button"
                    on:click={() => mode = mode === 'login' ? 'register' : 'login'}
                    class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                >
                    {mode === 'login' ? 'Daftar di sini' : 'Masuk di sini'}
                </button>
            </div>
        </form>
    </div>
</div>