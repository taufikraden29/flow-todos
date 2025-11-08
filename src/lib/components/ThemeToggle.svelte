<script>
    import { onMount } from 'svelte';
    
    let darkMode = false;
    
    onMount(() => {
      // Check saved theme preference
      const saved = localStorage.getItem('darkMode');
      darkMode = saved === 'true';
      updateTheme();
    });
    
    function toggleTheme() {
      darkMode = !darkMode;
      updateTheme();
      localStorage.setItem('darkMode', darkMode.toString());
    }
    
    function updateTheme() {
      if (darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  </script>
  
  <button
    on:click={toggleTheme}
    class="w-14 h-8 flex items-center rounded-full p-1 bg-gradient-to-r from-blue-400 to-indigo-500 dark:from-gray-600 dark:to-gray-700 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-300 dark:focus:ring-gray-400"
    aria-label="Toggle dark mode"
  >
    <div 
      class="w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 flex items-center justify-center text-xs"
      class:translate-x-6={darkMode}
    >
      {#if darkMode}
        <i class="fas fa-moon text-yellow-500"></i>
      {:else}
        <i class="fas fa-sun text-yellow-500"></i>
      {/if}
    </div>
  </button>
  
  <style>
    :global(.dark) {
      color-scheme: dark;
    }
  </style>