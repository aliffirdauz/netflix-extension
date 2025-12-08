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

// Firebase Authentication
const API_KEY = "AIzaSyCuxlSlYba9bT7ewMgL6gFUeSCDuujngYQ";
const AUTH_URL = "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword";

class FirebaseAuth {
    async signIn(email, password) {
        try {
            const response = await fetch(`${AUTH_URL}?key=${API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    password: password,
                    returnSecureToken: true
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error?.message || 'Login failed');
            }

            // Store auth token
            await chrome.storage.local.set({
                authToken: data.idToken,
                refreshToken: data.refreshToken,
                userEmail: data.email,
                expiresAt: Date.now() + (parseInt(data.expiresIn) * 1000)
            });

            return { success: true, user: data };
        } catch (error) {
            console.error('Auth error:', error);
            return { success: false, error: error.message };
        }
    }

    async isAuthenticated() {
        try {
            const result = await chrome.storage.local.get(['authToken', 'expiresAt']);
            
            if (!result.authToken || !result.expiresAt) {
                return false;
            }

            // Check if token expired
            if (Date.now() >= result.expiresAt) {
                // Token expired, need to refresh or re-login
                await this.signOut();
                return false;
            }

            return true;
        } catch (error) {
            console.error('Check auth error:', error);
            return false;
        }
    }

    async signOut() {
        try {
            await chrome.storage.local.remove(['authToken', 'refreshToken', 'userEmail', 'expiresAt']);
            return { success: true };
        } catch (error) {
            console.error('Sign out error:', error);
            return { success: false, error: error.message };
        }
    }

    async getCurrentUser() {
        try {
            const result = await chrome.storage.local.get(['userEmail', 'authToken']);
            if (result.authToken) {
                return { email: result.userEmail };
            }
            return null;
        } catch (error) {
            console.error('Get user error:', error);
            return null;
        }
    }
}

// Export singleton instances
export const db = new FirebaseDB(DB_URL);
export const auth = new FirebaseAuth();