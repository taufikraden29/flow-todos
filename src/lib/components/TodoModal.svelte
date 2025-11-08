<script>
    import { createEventDispatcher } from 'svelte';
    import { onMount, afterUpdate } from 'svelte';

    export let show = false;
    export let todo = {
        $id: '',
        text: '',
        completed: false,
        userId: '',
        priority: 'medium',
        dueDate: '',
        category: ''
    };

    const dispatch = createEventDispatcher();
    let isOpen = false;
    let todoCopy = { ...todo };
    let isEditing = false;

    // Priority options
    const priorities = [
        { value: 'low', label: 'Rendah' },
        { value: 'medium', label: 'Sedang' },
        { value: 'high', label: 'Tinggi' }
    ];

    // Category options
    const categories = [
        { value: 'work', label: 'Pekerjaan' },
        { value: 'personal', label: 'Pribadi' },
        { value: 'shopping', label: 'Belanja' },
        { value: 'health', label: 'Kesehatan' },
        { value: 'other', label: 'Lainnya' }
    ];

    onMount(() => {
        // Enable body scroll when modal closes
        document.body.style.overflow = show ? 'hidden' : '';
    });

    afterUpdate(() => {
        // Update body scroll based on modal state
        document.body.style.overflow = show ? 'hidden' : '';
    });

    $: if (show && !isOpen) {
        isOpen = true;
        todoCopy = { ...todo };
        isEditing = !!todo.$id; // If todo has an id, we're editing
    }

    $: if (!show && isOpen) {
        isOpen = false;
    }

    function closeModal() {
        dispatch('close');
        document.body.style.overflow = '';
    }

    function handleSubmit() {
        // Validate required fields
        if (!todoCopy.text.trim()) {
            alert('Deskripsi tugas harus diisi');
            return;
        }

        // Validate due date if provided
        if (todoCopy.dueDate && !isValidDate(todoCopy.dueDate)) {
            alert('Tanggal jatuh tempo tidak valid');
            return;
        }

        dispatch('save', { ...todoCopy });
        closeModal();
    }

    /**
     * @param {string} dateString
     */
    function isValidDate(dateString) {
        if (!dateString) return true; // Allow empty dates
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date.getTime());
    }

    function handleCancel() {
        closeModal();
    }

    // Close modal on Escape key press
    /**
     * @param {KeyboardEvent} e
     */
    function handleKeydown(e) {
        if (e.key === 'Escape') {
            closeModal();
        }
    }

    // Handle background click
    /**
     * @param {Event} e
     */
    function handleBackdropClick(e) {
        const event = /** @type {PointerEvent} */ (e);
        if (event.target === event.currentTarget) {
            closeModal();
        }
    }
</script>

<svelte:window on:keydown={handleKeydown} />

{#if show}
<div 
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
    on:click={handleBackdropClick}
>
    <div 
        class="w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-2xl transform transition-all"
        on:click|stopPropagation
    >
        <div class="p-6">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-xl font-semibold text-gray-800 dark:text-white">
                    {isEditing ? 'Edit Tugas' : 'Tambah Tugas Baru'}
                </h3>
                <button 
                    on:click={closeModal}
                    class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    aria-label="Tutup modal"
                >
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <form on:submit|preventDefault={handleSubmit}>
                <!-- Text Input -->
                <div class="mb-4">
                    <label for="text" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Deskripsi Tugas *
                    </label>
                    <textarea
                        id="text"
                        bind:value={todoCopy.text}
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                               bg-white dark:bg-gray-700 text-gray-800 dark:text-white
                               focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                               transition-colors duration-200"
                        rows="3"
                        placeholder="Deskripsi tugas..."
                        required
                    ></textarea>
                </div>

                <!-- Priority Selection -->
                <div class="mb-4">
                    <label for="priority" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Prioritas
                    </label>
                    <select
                        id="priority"
                        bind:value={todoCopy.priority}
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                               bg-white dark:bg-gray-700 text-gray-800 dark:text-white
                               focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                               transition-colors duration-200"
                    >
                        {#each priorities as priority}
                            <option value={priority.value}>{priority.label}</option>
                        {/each}
                    </select>
                </div>

                <!-- Category Selection -->
                <div class="mb-4">
                    <label for="category" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Kategori
                    </label>
                    <select
                        id="category"
                        bind:value={todoCopy.category}
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                               bg-white dark:bg-gray-700 text-gray-800 dark:text-white
                               focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                               transition-colors duration-200"
                    >
                        <option value="">Pilih kategori</option>
                        {#each categories as category}
                            <option value={category.value}>{category.label}</option>
                        {/each}
                    </select>
                </div>

                <!-- Due Date -->
                <div class="mb-4">
                    <label for="dueDate" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Tanggal Jatuh Tempo
                    </label>
                    <input
                        type="date"
                        id="dueDate"
                        bind:value={todoCopy.dueDate}
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                               bg-white dark:bg-gray-700 text-gray-800 dark:text-white
                               focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                               transition-colors duration-200"
                    />
                </div>

                <!-- Completed Checkbox -->
                <div class="mb-6 flex items-center">
                    <input
                        type="checkbox"
                        id="completed"
                        bind:checked={todoCopy.completed}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label for="completed" class="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                        Tandai sebagai selesai
                    </label>
                </div>

                <!-- User ID Input (only shown in edit mode or if needed) -->
                {#if isEditing}
                <!-- Hide user ID field as it's managed automatically -->
                {/if}

                <!-- Action Buttons -->
                <div class="flex justify-end space-x-3">
                    <button
                        type="button"
                        on:click={handleCancel}
                        class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 dark:text-gray-300
                               bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600
                               transition-colors duration-200"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg
                               font-medium transition-colors duration-200 shadow-md"
                    >
                        {isEditing ? 'Simpan Perubahan' : 'Tambah Tugas'}
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>
{/if}