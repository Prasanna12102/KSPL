import React, { useEffect, useState } from 'react';

const AdminPanel = () => {
    const [pendingUsers, setPendingUsers] = useState([]);
    const [message, setMessage] = useState('');

    const fetchPendingUsers = async () => {
        try {
            const response = await fetch('http://localhost:5000/admin/notifications');
            const data = await response.json();
            setPendingUsers(data.filter(notification => notification.status === 'Unread'));
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const handleAction = async (userId, approve) => {
        try {
            const response = await fetch('http://localhost:5000/admin/approve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, approve }),
            });
            const result = await response.json();
            setMessage(result.message);
            fetchPendingUsers();
        } catch (error) {
            console.error('Error updating user status:', error);
        }
    };

    useEffect(() => {
        fetchPendingUsers();
    }, []);

    return (
        <div>
            <h1>Admin Panel</h1>
            {message && <p>{message}</p>}
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Message</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {pendingUsers.map((user) => (
                        <tr key={user.id}>
                            <td>{user.id}</td>
                            <td>{user.message}</td>
                            <td>
                                <button onClick={() => handleAction(user.user_id, true)}>Approve</button>
                                <button onClick={() => handleAction(user.user_id, false)}>Reject</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminPanel;
