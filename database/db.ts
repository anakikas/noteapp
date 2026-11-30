import * as SQLite from 'expo-sqlite';
import { Note } from '../types/Note';
import { Place } from '../types/Place';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

const getDb = () => {
    if (!dbPromise) {
        dbPromise = (async () => {
            const db = await SQLite.openDatabaseAsync ('noteapp.db');
            await db.execAsync(`
                
                CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY NOT NULL,
                title TEXT NOT NULL,
                description TEXT NOT NULL
                );
                
                CREATE TABLE IF NOT EXISTS places (
                id INTEGER PRIMARY KEY NOT NULL,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                rating TEXT NOT NULL
                );
            `);
            return db
        })();
    }
    return dbPromise;
};


export const getNotes = async (): Promise<Note[]> => {
    const db = await getDb();
    return await db.getAllAsync<Note>('SELECT * FROM notes');
};

export const addNote = async (note: Note) => {
    const db = await getDb();
    await db.runAsync(
        'INSERT INTO notes( id, title, description) VALUES (?, ?, ?)',
        [note.id, note.title, note.description]
    );
};

export const deleteNote = async (id: number) => {
    const db = await getDb();
     await db.runAsync('DELETE FROM notes WHERE id = ?', [id]);
};


export const getPlaces = async (): Promise<Place[]> => {
    const db = await getDb();
    return await db.getAllAsync<Place>('SELECT * FROM places');
};

export const addPlace = async (place: Place) => {
    const db = await getDb();
    await db.runAsync(
        'INSERT INTO places( id, title, description, latitude, longitude, rating) VALUES (?, ?, ?, ?, ?, ?)',
        [place.id, place.title, place.description, place.latitude, place.longitude, place.rating]
    );
};

export const deletePlace = async (id: number) => {
    const db = await getDb();
     await db.runAsync('DELETE FROM places WHERE id = ?', [id]);
};