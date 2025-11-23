import React, { useEffect, useState } from 'react';

const AdminPanel = () => {
    const [notifications, setNotifications] = useState([]);
    const [message, setMessage] = useState('');

    const fetchNotifications = async () => {
        try {
            const response = await fetch('http://localhost:5000/admin/notifications');
            const data = await response.json();
            setNotifications(data);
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
            fetchNotifications(); // Refresh notifications
        } catch (error) {
            console.error('Error approving/rejecting user:', error);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    return (
        <div>
            <h1>Admin Notifications</h1>
            {message && <p>{message}</p>}
            <ul>
                {notifications.length > 0 ? (
                    notifications.map((notification) => (
                        <li key={notification.notification_id}>
                            <p>{notification.message}</p>
                            <p>Status: {notification.notification_status}</p>
                            <p>User: {notification.username} ({notification.email})</p>
                            <button onClick={() => handleAction(notification.user_id, true)}>Approve</button>
                            <button onClick={() => handleAction(notification.user_id, false)}>Reject</button>
                        </li>
                    ))
                ) : (
                    <p>No notifications available.</p>
                )}
            </ul>
        </div>
    );
};

export default AdminPanel;
