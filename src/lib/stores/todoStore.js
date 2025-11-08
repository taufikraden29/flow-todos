import { writable, get } from 'svelte/store';
import { databases, Query, APPWRITE_DATABASE_ID, APPWRITE_COLLECTION_ID } from '$lib/appwrite';
import { user } from './authStore';

/**
 * @typedef {Object} AppwriteUser
 * @property {string} $id
 * @property {string} email
 * @property {string} name
 * @property {Record<string, any>} [prefs]
 */

/**
 * @typedef {Object} Todo
 * @property {string} $id
 * @property {string} text
 * @property {boolean} completed
 * @property {string} userId
 * @property {string} priority
 * @property {string} category
 * @property {string} [dueDate]
 * @property {string} [createdAt]
 * @property {string} [updatedAt]
 */

// State stores
export const todos = writable(/** @type {Todo[]} */([]));
export const currentFilter = writable('all');
export const isLoading = writable(false);
export const error = writable(/** @type {string | null} */(null));

// Actions
export const todoActions = {
    // Load todos dari Appwrite
    async loadTodos() {
        isLoading.set(true);
        error.set(null);

        try {
            // Get current user ID to filter todos
            const currentUser = get(user);
            const currentUserId = /** @type {AppwriteUser} */ (currentUser)?.$id;
            if (!currentUserId) {
                throw new Error('User tidak ditemukan. Harap login terlebih dahulu.');
            }

            // Query todos for current user
            const response = await databases.listDocuments(
                APPWRITE_DATABASE_ID,
                APPWRITE_COLLECTION_ID,
                [Query.equal('userId', currentUserId)] // Filter by current user
            );
            todos.set(/** @type {Todo[]} */(/** @type {unknown} */ (response.documents)));
        } catch (err) {
            error.set(/** @type {Error} */(err).message);
            console.error('Error loading todos:', err);
        } finally {
            isLoading.set(false);
        }
    },

    /**
     * @param {string} text
     * @param {string} priority
     * @param {string} [dueDate]
     * @param {string} [category]
     */
    // Tambah todo baru
    async addTodo(text, priority = 'medium', dueDate = '', category = 'other') {
        if (!text.trim()) return;

        try {
            // Get the user from store and extract the ID
            const currentUser = get(user);
            const currentUserId = /** @type {AppwriteUser} */ (currentUser)?.$id;
            if (!currentUserId) {
                throw new Error('User tidak ditemukan. Harap login terlebih dahulu.');
            }

            const newTodo = {
                text: text.trim(),
                completed: false,
                priority: priority,
                category: category,
                userId: currentUserId,
                dueDate: dueDate,
            };

            const response = await databases.createDocument(
                APPWRITE_DATABASE_ID,
                APPWRITE_COLLECTION_ID,
                'unique()',
                newTodo
            );

            todos.update(current => [...current, /** @type {Todo} */ (/** @type {unknown} */ (response))]);
            return response;
        } catch (err) {
            error.set(/** @type {Error} */(err).message);
            console.error('Error adding todo:', err);
            throw err;
        }
    },

    /**
     * @param {string} id
     */
    // Toggle status todo
    async toggleTodo(id) {
        try {
            const $todos = get(todos);
            const todo = $todos.find(t => t.$id === id);
            if (!todo) return;

            const updatedFields = {
                completed: !todo.completed,
                updatedAt: new Date().toISOString()
            };

            const response = await databases.updateDocument(
                APPWRITE_DATABASE_ID,
                APPWRITE_COLLECTION_ID,
                id,
                updatedFields
            );

            todos.update(current =>
                current.map(t => t.$id === id ? /** @type {Todo} */ (/** @type {unknown} */ (response)) : t)
            );
        } catch (err) {
            error.set(/** @type {Error} */(err).message);
            console.error('Error toggling todo:', err);
        }
    },

    /**
     * @param {Todo} todo
     */
    // Update todo
    async updateTodo(todo) {
        try {
            // Verify that the todo belongs to the current user
            const currentUser = get(user);
            const currentUserId = /** @type {AppwriteUser} */ (currentUser)?.$id;
            if (!currentUserId || todo.userId !== currentUserId) {
                throw new Error('Tidak dapat memperbarui tugas milik pengguna lain.');
            }

            const updatedFields = {
                text: todo.text,
                completed: todo.completed,
                priority: todo.priority,
                category: todo.category,
                userId: todo.userId, // Keep the original userId
                dueDate: todo.dueDate || '',
            };

            const response = await databases.updateDocument(
                APPWRITE_DATABASE_ID,
                APPWRITE_COLLECTION_ID,
                todo.$id,
                updatedFields
            );

            todos.update(current =>
                current.map(t => t.$id === todo.$id ? /** @type {Todo} */ (/** @type {unknown} */ (response)) : t)
            );
        } catch (err) {
            error.set(/** @type {Error} */(err).message);
            console.error('Error updating todo:', err);
        }
    },

    /**
     * @param {string} id
     */
    // Hapus todo
    async deleteTodo(id) {
        try {
            // First retrieve the todo to check ownership
            const currentUser = get(user);
            const currentUserId = /** @type {AppwriteUser} */ (currentUser)?.$id;
            if (!currentUserId) {
                throw new Error('Anda harus login untuk menghapus tugas.');
            }

            // Verify the todo belongs to the current user before deletion
            const currentTodos = get(todos);
            const todoToDelete = currentTodos.find(t => t.$id === id);

            if (todoToDelete && todoToDelete.userId !== currentUserId) {
                throw new Error('Tidak dapat menghapus tugas milik pengguna lain.');
            }

            await databases.deleteDocument(
                APPWRITE_DATABASE_ID,
                APPWRITE_COLLECTION_ID,
                id
            );

            todos.update(current => current.filter(t => t.$id !== id));
        } catch (err) {
            error.set(/** @type {Error} */(err).message);
            console.error('Error deleting todo:', err);
        }
    }
};