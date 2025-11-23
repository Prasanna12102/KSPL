import React, { useEffect, useState } from 'react';
import axios from 'axios';

const UserRole = () => {
    const [role, setRole] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        axios.get('/api/getRole', {
            headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
        })
            .then(response => {
                setRole(response.data.role);
            })
            .catch(error => {
                setError(error.response?.data?.message || 'Error fetching role');
            });
    }, []);

    return (
        <div>
            {error ? (
                <p>Error: {error}</p>
            ) : (
                <p>User Role: {role || 'Loading...'}</p>
            )}
        </div>
    );
};

export default UserRole;
