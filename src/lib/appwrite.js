import { Client, Databases, Account, Query } from 'appwrite';



// Konfigurasi Appwrite - PAKAI KONFIGURASI ANDA
const APPWRITE_ENDPOINT = 'https://sgp.cloud.appwrite.io/v1';
const APPWRITE_PROJECT_ID = '6905db3a001821aa98ec';
const APPWRITE_DATABASE_ID = '690f1da9003e5696d4a7';
const APPWRITE_COLLECTION_ID = 'todos';

// Initialize Appwrite client
const client = new Client()

// ✅ PASTIKAN client di-setup di client side saja
if (typeof window !== 'undefined') {
    console.log('Initializing Appwrite client...');
    client
        .setEndpoint(APPWRITE_ENDPOINT)
        .setProject(APPWRITE_PROJECT_ID);
}

const databases = new Databases(client);
const account = new Account(client);

export { client, databases, account, Query, APPWRITE_DATABASE_ID, APPWRITE_COLLECTION_ID };