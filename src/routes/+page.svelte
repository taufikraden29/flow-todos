<script>
    import { afterNavigate } from '$app/navigation';
    import { browser } from '$app/environment';
    import { goto } from '$app/navigation';
    import { onMount } from 'svelte';
    import '../app.css'; // Import Tailwind CSS
    import { todoActions, todos, currentFilter, isLoading, error } from '$lib/stores/todoStore';
    import { pomodoroActions, timerMode, isTimerRunning, timerDisplay, timerProgress, pomodoroCount } from '$lib/stores/pomodoroStore';
    import { user, isAuthenticated, isAuthLoading, authActions } from '$lib/stores/authStore';
    import { get } from 'svelte/store';
    import ThemeToggle from '$lib/components/ThemeToggle.svelte';
    import TodoList from '$lib/components/TodoList.svelte';
    import PomodoroTimer from '$lib/components/PomodoroTimer.svelte';
    import { completedTasks } from '$lib/stores/statsStore';
    
    let isCheckingAuth = $state(true);
    
    // Check authentication status
    onMount(async () => {
      if (browser) {
        await authActions.checkSession();
        
        // Load todos if authenticated, redirect otherwise
        if (!get(isAuthenticated)) {
          isCheckingAuth = false;
          await goto('/auth');
        } else {
          todoActions.loadTodos();
          isCheckingAuth = false;
        }
      }
    });
    
    // Request notification permission
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  </script>
  
  <svelte:head>
    <title>FocusFlow - Todo dengan Pomodoro</title>
  </svelte:head>
  
    {#if isCheckingAuth}
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div class="text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        <p class="mt-4 text-gray-600 dark:text-gray-400">Memeriksa status login...</p>
      </div>
    </div>
  {:else}
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 text-gray-800 dark:text-gray-100 transition-colors duration-300">
      <div class="container mx-auto px-4 py-8 max-w-6xl">
        <!-- Header -->
        <header class="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div class="flex items-center space-x-3">
              <div class="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <i class="fas fa-tasks text-xl text-blue-600 dark:text-blue-400"></i>
              </div>
              <div>
                <h1 class="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                  FocusFlow
                </h1>
                <p class="text-gray-600 dark:text-gray-400 text-sm mt-1">
                  Tingkatkan Produktivitas dengan Teknik Pomodoro
                </p>
              </div>
            </div>
            <div class="flex items-center space-x-3">
              <button
                onclick={() => authActions.signOut()}
                class="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg
                       font-medium transition-colors duration-200 shadow-md"
              >
                <i class="fas fa-sign-out-alt mr-2"></i>
                Keluar
              </button>
              <ThemeToggle />
            </div>
          </div>
        </header>
    
        <!-- Main Content -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Todo Card -->
          <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 transition-all duration-300 hover:shadow-xl">
            <TodoList />
          </div>
    
          <!-- Pomodoro Card -->
          <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 transition-all duration-300 hover:shadow-xl">
            <PomodoroTimer />
          </div>
        </div>
    
        <!-- Footer -->
        <footer class="text-center mt-12 text-gray-600 dark:text-gray-400 text-sm">
          <p>FocusFlow &copy; 2025 - Powered by Svelte & Appwrite</p>
        </footer>
      </div>
    </div>
  {/if}
  
  <style>
    :global(.dark) {
      color-scheme: dark;
    }
  </style>