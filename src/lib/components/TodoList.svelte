<script>
    import { todoActions, todos, currentFilter, isLoading, error } from '$lib/stores/todoStore';
    import { completedTasks } from '$lib/stores/statsStore';
    import TodoModal from './TodoModal.svelte';
    
    let newTodoText = '';
    let showMessage = false;
    let message = '';
    let messageType = 'success';
    let showTodoModal = false;
    let currentTodo = {
        $id: '',
        text: '',
        completed: false,
        userId: '',
        priority: 'medium',
        dueDate: '',
        category: ''
    };
    
    const filters = [
      { key: 'all', label: 'Semua' },
      { key: 'active', label: 'Aktif' },
      { key: 'completed', label: 'Selesai' }
    ];
    
    $: filteredTodos = $todos.filter(/** @type {function} */ (todo) => {
      if ($currentFilter === 'active') return !todo.completed;
      if ($currentFilter === 'completed') return todo.completed;
      return true;
    });
    
    $: activeCount = $todos.filter(/** @type {function} */ (t) => !t.completed).length;
    $: totalCount = $todos.length;
    
    /**
     * @param {string} text
     * @param {string} type
     */
    function showTempMessage(text, type = 'success') {
      message = text;
      messageType = type;
      showMessage = true;
      setTimeout(() => showMessage = false, 3000);
    }
    
    function openAddModal() {
        currentTodo = {
            $id: '',
            text: '',
            completed: false,
            userId: '',
            priority: 'medium',
            dueDate: '',
            category: ''
        };
        showTodoModal = true;
    }
    
    /**
     * @param {import('$lib/stores/todoStore').Todo} todo
     */
    function openEditModal(todo) {
        currentTodo = { 
            $id: todo.$id,
            text: todo.text,
            completed: todo.completed,
            priority: todo.priority || 'medium',
            userId: todo.userId || '',
            dueDate: todo.dueDate || '',
            category: todo.category || ''
        };
        showTodoModal = true;
    }
    
    /**
     * @param {CustomEvent<import('$lib/stores/todoStore').Todo>} e
     */
    async function handleSaveTodo(e) {
        const savedTodo = e.detail;
        try {
            if (savedTodo.$id) {
                // Update existing todo
                await todoActions.updateTodo(savedTodo);
                showTempMessage('Tugas berhasil diperbarui!');
            } else {
                // Add new todo
                await todoActions.addTodo(
                    savedTodo.text, 
                    savedTodo.priority, 
                    savedTodo.dueDate, 
                    savedTodo.category
                );
                showTempMessage('Tugas berhasil ditambahkan!');
            }
        } catch (err) {
            showTempMessage('Gagal menyimpan tugas', 'error');
        }
    }
    
    /**
     * @param {KeyboardEvent} e
     */
    function handleKeyPress(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            openAddModal();
        }
    }
  </script>

  <div class="h-full flex flex-col">
    <!-- Card Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
      <div class="flex items-center space-x-2 mb-2 sm:mb-0">
        <i class="fas fa-list-check text-xl text-blue-500"></i>
        <h2 class="text-xl font-semibold">Daftar Tugas</h2>
      </div>
      <span class="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
        {activeCount} dari {totalCount} tugas
      </span>
    </div>

    <!-- Input Section -->
    <div class="flex flex-col sm:flex-row gap-3 mb-6">
      <input
        type="text"
        bind:value={newTodoText}
        on:keypress={handleKeyPress}
        placeholder="Tekan Enter untuk menambahkan tugas baru..."
        class="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg 
               bg-white dark:bg-gray-700 text-gray-800 dark:text-white
               focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
               transition-colors duration-200"
      />
      <button
        on:click={openAddModal}
        class="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg
               font-medium flex items-center justify-center space-x-2 transition-all duration-200
               shadow-md hover:shadow-lg"
      >
        <i class="fas fa-plus"></i>
        <span>Tambah Detail</span>
      </button>
    </div>

    <!-- Message Area -->
    {#if showMessage}
      <div class={`mb-4 p-3 rounded-lg flex items-center space-x-3 ${messageType === 'success' 
        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200 border border-green-200 dark:border-green-800/50' 
        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200 border border-red-200 dark:border-red-800/50'}`}>
        <i class={`fas ${messageType === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
        <span>{message}</span>
      </div>
    {/if}

    <!-- Loading State and Content -->
    <div class="flex-1 overflow-y-auto">
      {#if $isLoading}
        <div class="flex justify-center items-center py-12">
          <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      {:else}
        <!-- Filters -->
        <div class="flex flex-wrap gap-2 mb-4">
          {#each filters as filter}
            <button
              class={`px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 ${
                $currentFilter === filter.key
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300'
              }`}
              on:click={() => $currentFilter = filter.key}
            >
              {filter.label}
            </button>
          {/each}
        </div>

        <!-- Todo List -->
        <div class="space-y-2 max-h-96 overflow-y-auto pr-2 -mr-2">
          {#if filteredTodos.length === 0}
            <!-- Empty State -->
            <div class="text-center py-12 text-gray-500 dark:text-gray-400">
              <div class="inline-flex items-center justify-center p-4 bg-gray-100 dark:bg-gray-800/50 rounded-full mb-4">
                <i class="fas fa-clipboard-list text-3xl opacity-70"></i>
              </div>
              <h3 class="text-lg font-medium mb-1">Tidak ada tugas</h3>
              <p class="text-gray-600 dark:text-gray-500">
                {$currentFilter === 'all' 
                  ? 'Tambahkan tugas baru untuk memulai' 
                  : $currentFilter === 'active' 
                  ? 'Tidak ada tugas aktif' 
                  : 'Tidak ada tugas yang selesai'}
              </p>
            </div>
          {:else}
            <ul class="space-y-3">
              {#each filteredTodos as todo (todo.$id)}
                <li class={`p-4 rounded-lg border transition-all duration-200 cursor-pointer hover:shadow-md ${
                  todo.completed 
                    ? 'border-green-200 dark:border-green-900/50 bg-green-50/30 dark:bg-green-900/10' 
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/70'
                }`}
                on:click={() => openEditModal(todo)}>
                  
                  <div class="flex items-start">
                    <!-- Checkbox -->
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      on:change={() => todoActions.toggleTodo(todo.$id)}
                      class="mt-1 mr-3 h-5 w-5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    
                    <!-- Todo Content -->
                    <div class="flex-1 min-w-0">
                      <div class="flex items-start justify-between">
                        <div class="flex-1">
                          <span class={`block ${todo.completed ? 'line-through text-gray-500 dark:text-gray-500' : 'text-gray-800 dark:text-gray-200'}`}>
                            {todo.text}
                          </span>
                          
                          <!-- Additional info row -->
                          <div class="flex flex-wrap gap-2 mt-2">
                            <!-- Priority Badge -->
                            {#if todo.priority && todo.priority !== 'medium'}
                              <span class={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                                todo.priority === 'high' 
                                  ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                  : todo.priority === 'low'
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                  : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                              }`}>
                                {todo.priority}
                              </span>
                            {/if}
                            
                            <!-- Category Badge -->
                            {#if todo.category}
                              <span class="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                {todo.category}
                              </span>
                            {/if}
                            
                            <!-- Due Date -->
                            {#if todo.dueDate}
                              <span class="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300">
                                <i class="fas fa-calendar-alt mr-1"></i>
                                {new Date(todo.dueDate).toLocaleDateString()}
                              </span>
                            {/if}
                          </div>
                        </div>
                        
                        <div class="flex space-x-2">
                          <!-- Edit Button -->
                          <button
                            on:click|stopPropagation={() => openEditModal(todo)}
                            class="p-1.5 text-gray-500 hover:text-blue-500 hover:bg-blue-50 
                                   dark:hover:bg-blue-900/20 rounded-full transition-colors duration-200"
                            title="Edit tugas"
                          >
                            <i class="fas fa-edit text-sm"></i>
                          </button>
                          
                          <!-- Delete Button -->
                          <button
                            on:click|stopPropagation={() => todoActions.deleteTodo(todo.$id)}
                            class="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 
                                   dark:hover:bg-red-900/20 rounded-full transition-colors duration-200"
                            title="Hapus tugas"
                          >
                            <i class="fas fa-trash text-sm"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
      {/if}
    </div>
  </div>
  
  <!-- Todo Modal -->
  <TodoModal
    show={showTodoModal}
    todo={currentTodo}
    on:close={() => showTodoModal = false}
    on:save={handleSaveTodo}
  />
  
  <style>
    /* Custom scrollbar */
    :global(.dark) .scroll-area {
        scrollbar-color: #4f46e5 #1e293b;
      }
      
      .scroll-area::-webkit-scrollbar {
        width: 6px;
      }
      
      .scroll-area::-webkit-scrollbar-track {
        background: #f1f5f9;
        border-radius: 10px;
      }
      
      .scroll-area::-webkit-scrollbar-thumb {
        background: #6366f1;
        border-radius: 10px;
      }
      
      :global(.dark) .scroll-area::-webkit-scrollbar-track {
        background: #1e293b;
      }
    </style>