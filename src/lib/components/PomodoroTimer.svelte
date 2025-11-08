<script>
    import { pomodoroActions, timerMode, isTimerRunning, timerDisplay, timerProgress, pomodoroCount, timerSeconds } from '$lib/stores/pomodoroStore';
    import { completedTasks } from '$lib/stores/statsStore';
    
    let showNotification = false;
    let notificationMessage = '';
    
    /**
     * @param {string} message
     */
    function showTempNotification(message) {
      notificationMessage = message;
      showNotification = true;
      setTimeout(() => showNotification = false, 3000);
    }
    
    function handleStartTimer() {
      pomodoroActions.startTimer();
    }
    
    function handlePauseTimer() {
      pomodoroActions.pauseTimer();
    }
    
    function handleResetTimer() {
      pomodoroActions.resetTimer();
    }
    
    /**
     * @param {string} mode
     */
    function handleSwitchMode(mode) {
      pomodoroActions.switchMode(mode);
    }
    
    $: statusText = $isTimerRunning ? 'Berjalan' : 
                    $timerSeconds === ($timerMode === 'work' ? 25 * 60 : 5 * 60) ? 'Siap' : 'Dijeda';
    
    $: modeText = $timerMode === 'work' ? 'Siap Bekerja' : 'Siap Istirahat';
  </script>
  
  <div class="h-full flex flex-col">
    <!-- Card Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
      <div class="flex items-center space-x-2 mb-2 sm:mb-0">
        <i class={`fas fa-clock text-xl ${$timerMode === 'work' ? 'text-red-500' : 'text-green-500'}`}></i>
        <h2 class="text-xl font-semibold">Pomodoro Timer</h2>
      </div>
      <span class={`text-sm px-3 py-1 rounded-full ${
        $timerMode === 'work'
          ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200' 
          : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
      }`}>
        {statusText}
      </span>
    </div>
  
    <!-- Timer Display -->
    <div class="text-center mb-8">
      <div class={`text-6xl sm:text-7xl font-bold mb-4 font-mono tracking-tighter ${
        $timerMode === 'work' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
      }`}>
        {$timerDisplay}
      </div>
      
      <!-- Progress Ring -->
      <div class="relative w-48 h-48 mx-auto">
        <svg class="w-full h-full" viewBox="0 0 100 100">
          <!-- Background circle -->
          <circle 
            cx="50" 
            cy="50" 
            r="45" 
            fill="none" 
            stroke="#e5e7eb" 
            stroke-width="8" 
            class="dark:stroke-gray-700"
          />
          <!-- Progress circle -->
          <circle 
            cx="50" 
            cy="50" 
            r="45" 
            fill="none" 
            stroke={$timerMode === 'work' ? '#ef4444' : '#10b981'} 
            stroke-width="8" 
            stroke-linecap="round"
            transform="rotate(-90 50 50)"
            stroke-dasharray="283" 
            stroke-dashoffset={283 - (283 * $timerProgress) / 100}
            class="transition-all duration-1000 ease-linear"
          />
        </svg>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="text-sm font-medium text-gray-600 dark:text-gray-300">
            {$timerProgress.toFixed(0)}%
          </span>
        </div>
      </div>
    </div>
  
    <!-- Mode Selection -->
    <div class="flex justify-center space-x-2 mb-6">
      <button
        class={`px-5 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
          $timerMode === 'work' 
            ? 'bg-red-500 text-white shadow-md' 
            : 'bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300'
        }`}
        on:click={() => handleSwitchMode('work')}
      >
        Kerja
      </button>
      <button
        class={`px-5 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
          $timerMode === 'break' 
            ? 'bg-green-500 text-white shadow-md' 
            : 'bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300'
        }`}
        on:click={() => handleSwitchMode('break')}
      >
        Istirahat
      </button>
    </div>
  
    <!-- Timer Controls -->
    <div class="flex justify-center gap-3 mb-8">
      <button
        on:click={handleStartTimer}
        disabled={$isTimerRunning}
        class="px-5 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 
               text-white rounded-lg font-medium flex items-center space-x-2 
               transition-all duration-200 disabled:cursor-not-allowed shadow-md"
      >
        <i class="fas fa-play"></i>
        <span>Mulai</span>
      </button>
      
      <button
        on:click={handlePauseTimer}
        disabled={!$isTimerRunning}
        class="px-5 py-3 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 
               text-white rounded-lg font-medium flex items-center space-x-2 
               transition-all duration-200 disabled:cursor-not-allowed shadow-md"
      >
        <i class="fas fa-pause"></i>
        <span>Jeda</span>
      </button>
      
      <button
        on:click={handleResetTimer}
        class="px-5 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg 
               font-medium flex items-center space-x-2 transition-all duration-200 shadow-md"
      >
        <i class="fas fa-redo"></i>
        <span>Reset</span>
      </button>
    </div>
  
    <!-- Stats -->
    <div class="grid grid-cols-2 gap-4 mt-auto">
      <div class="bg-white dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 p-4 rounded-lg text-center shadow-sm">
        <div class="text-2xl font-bold text-red-600 dark:text-red-400 mb-1">{$pomodoroCount}</div>
        <div class="text-xs text-gray-600 dark:text-gray-400">Pomodoro Selesai</div>
      </div>
      <div class="bg-white dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 p-4 rounded-lg text-center shadow-sm">
        <div class="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">{$completedTasks}</div>
        <div class="text-xs text-gray-600 dark:text-gray-400">Tugas Selesai</div>
      </div>
    </div>
  
    <!-- Notification -->
    {#if showNotification}
      <div class={`mt-4 p-3 rounded-lg flex items-center space-x-3 ${
        'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200 border border-green-200 dark:border-green-800/50'
      }`}>
        <i class="fas fa-check-circle"></i>
        <span>{notificationMessage}</span>
      </div>
    {/if}
  </div>