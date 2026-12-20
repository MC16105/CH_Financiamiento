import {
    createContext,
    useContext,
    useEffect,
    useState
} from 'react';

import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = sessionStorage.getItem('token');

        if (!token) {
            setLoading(false);
            return;
        }

        api.get('/auth/me')
            .then(({ data }) => setUser(data))
            .catch(() => {
                sessionStorage.removeItem('token');
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    const login = async (username, password) => {
        const { data } = await api.post('/auth/login', {
            username,
            password
        });

        sessionStorage.setItem('token', data.access_token);
        setUser(data.user);

        return data.user;
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } finally {
            sessionStorage.removeItem('token');
            setUser(null);
        }
    };

    const hasRole = (...roles) => {
        return roles.includes(user?.role?.nombre);
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            login,
            logout,
            hasRole,
            isAuthenticated: !!user
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}