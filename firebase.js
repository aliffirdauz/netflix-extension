// Firebase REST API wrapper
const DB_URL = "https://netflix-presence-system-default-rtdb.asia-southeast1.firebasedatabase.app";

class FirebaseDB {
    constructor(baseUrl) {
        this.baseUrl = baseUrl;
    }

    // Update data at a specific path
    async update(path, data) {
        try {
            const response = await fetch(`${this.baseUrl}/${path}.json`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Firebase update error:', error);
            throw error;
        }
    }

    // Set data at a specific path (overwrites)
    async set(path, data) {
        try {
            const response = await fetch(`${this.baseUrl}/${path}.json`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Firebase set error:', error);
            throw error;
        }
    }

    // Get data from a specific path
    async get(path) {
        try {
            const response = await fetch(`${this.baseUrl}/${path}.json`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Firebase get error:', error);
            throw error;
        }
    }

    // Listen to real-time changes using Server-Sent Events (SSE)
    listen(path, callback) {
        const eventSource = new EventSource(`${this.baseUrl}/${path}.json`);
        
        eventSource.addEventListener('put', (event) => {
            const data = JSON.parse(event.data);
            callback(data.data, data.path);
        });

        eventSource.addEventListener('patch', (event) => {
            const data = JSON.parse(event.data);
            callback(data.data, data.path);
        });

        eventSource.onerror = (error) => {
            console.error('EventSource error:', error);
        };

        return eventSource; // Return so it can be closed later
    }

    // Delete data at a specific path
    async delete(path) {
        try {
            const response = await fetch(`${this.baseUrl}/${path}.json`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Firebase delete error:', error);
            throw error;
        }
    }
}

// Export singleton instance
export const db = new FirebaseDB(DB_URL);