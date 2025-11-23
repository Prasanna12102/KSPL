import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "./NotificationsPage.css";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [reviewingShiftAdjustmentId, setReviewingShiftAdjustmentId] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setUser(storedUser);
    } else {
      setMessage("❌ User not found. Please log in again.");
      setLoading(false);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:5000/api/notifications", {
        params: { userId: user.id, role: user.role, team: user.team },
      });
      if (response.data.data) {
        setNotifications(response.data.data);
      }
    } catch (error) {
      console.error("❌ Error fetching notifications:", error);
      setMessage("❌ Failed to fetch notifications.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  const markNotificationAsRead = async (notificationId) => {
    try {
      await axios.post("http://localhost:5000/api/notifications/read", {
        notificationId,
        userId: user.id,
      });
    } catch (err) {
      console.error("❌ Failed to mark notification as read", err);
    }
  };

  const handlePermissionReview = async (permissionId, approve, notificationId) => {
    try {
      await axios.put(`http://localhost:5000/permissions/review/${permissionId}`, {
        approve,
        managerId: user.id,
        managerName: user.username,
      });

      await markNotificationAsRead(notificationId);

      const action = approve ? "approved" : "rejected";
      setMessage(`✅ Permission request ${action} successfully.`);
      setTimeout(() => setMessage(""), 3000);
      fetchNotifications();
    } catch (error) {
      console.error("Error reviewing permission:", error);
      setMessage("❌ Failed to review permission request.");
    }
  };

  const handleShiftSwapReview = async (shiftAdjustmentId, accept, notificationId) => {
    setReviewingShiftAdjustmentId(shiftAdjustmentId);
    try {
      await axios.put(`http://localhost:5000/shift-adjustments/review-swap/${shiftAdjustmentId}`, {
        accept,
        reviewerId: user.id,
        reviewerName: user.username,
      });

      await markNotificationAsRead(notificationId);

      const action = accept ? "accepted" : "rejected";
      setMessage(`✅ Shift swap request ${action} successfully.`);
      setTimeout(() => setMessage(""), 3000);
      fetchNotifications();
    } catch (error) {
      console.error("Error reviewing shift swap:", error);
      setMessage("❌ Failed to review shift swap request.");
    } finally {
      setReviewingShiftAdjustmentId(null);
    }
  };

  const handleManagerApproval = async (shiftAdjustmentId, approve, notificationType, notificationId) => {
    setReviewingShiftAdjustmentId(shiftAdjustmentId);
    try {
      await axios.put(`http://localhost:5000/shift-adjustments/manager-review/${shiftAdjustmentId}`, {
        approve,
        managerId: user.id,
        managerName: user.username,
      });

      await markNotificationAsRead(notificationId);

      const action = approve ? "approved" : "rejected";
      setMessage(`✅ Shift adjustment request ${action} successfully.`);
      setTimeout(() => setMessage(""), 3000);
      fetchNotifications();
    } catch (error) {
      console.error("Error reviewing shift adjustment:", error);
      setMessage("❌ Failed to review shift adjustment request.");
    } finally {
      setReviewingShiftAdjustmentId(null);
    }
  };

  const handleLeaveReview = async (leaveId, approve, notificationId) => {
    try {
      await axios.put(`http://localhost:5000/leaves/review/${leaveId}`, {
        approve,
        managerId: user.id,
        managerName: user.username,
      });

      await markNotificationAsRead(notificationId);

      const action = approve ? "approved" : "rejected";
      setMessage(`✅ Leave request ${action} successfully.`);
      setTimeout(() => setMessage(""), 3000);
      fetchNotifications();
    } catch (error) {
      console.error("Error reviewing leave request:", error);
      setMessage("❌ Failed to review leave request.");
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, fetchNotifications]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);
    return () => clearInterval(interval);
  }, [user, fetchNotifications]);

  const getNotificationIcon = (type) => {
    switch (type) {
      case "permission_request": return "📝";
      case "permission_response": return "✅";
      case "manager_decision": return "👔";
      case "shift_swap_request": return "🤝";
      case "shift_swap_response": return "👍";
      case "shift_swap_pending_manager_approval": return "⏳";
      case "direct_shift_adjustment_request": return "⚙️";
      case "shift_adjustment_approved": return "🎉";
      case "shift_adjustment_rejected": return "❌";
      case "leave_request": return "🌴";
      case "leave_response": return "📩";
      default: return "🔔";
    }
  };

  const formatNotificationType = (type) => {
    if (!type) return "NOTIFICATION";
    return type.replace(/_/g, " ").toUpperCase();
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ", " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="notifications-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading notifications...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="notifications-container">
        <div className="error-message">
          <h2>Access Denied</h2>
          <p>Please log in to view notifications.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="notifications-container">
      {message && (
        <div className={`message ${message.includes("❌") ? "error" : "success"}`}>
          {message}
        </div>
      )}

      <div className="notifications-section">
        {notifications.length === 0 ? (
          <div className="empty-state">
            <p>No notifications found.</p>
            <small>You'll see notifications here when there are updates.</small>
          </div>
        ) : (
          <div className="notifications-list">
            {notifications.map(notification => (
              <div key={notification.id} className="notification-card">
                {/* Header */}
                <div className="notification-header">
                  <div className="notification-icon-wrapper">
                    <span className="notification-icon">{getNotificationIcon(notification.type)}</span>
                  </div>
                  <div className="notification-meta">
                    <div className="notification-type-badge">
                      {formatNotificationType(notification.type)}
                    </div>
                    <div className="notification-timestamp">
                      {formatDateTime(notification.created_at)}
                    </div>
                  </div>
                </div>

                {/* Message */}
                <div className="notification-content">
                  <p className="notification-message">{notification.message}</p>
                </div>

                {/* Actions */}
                <div className="notification-actions">
                  {/* Leave request review */}
                  {notification.type === 'leave_request' && notification.status === 'unread' && user.role === 'Manager' && (
                    <>
                      <button
                        className="action-button approve-button"
                        onClick={() => handleLeaveReview(notification.related_leave_id, true, notification.id)}
                      >
                        ✅ Approve Leave
                      </button>
                      <button
                        className="action-button reject-button"
                        onClick={() => handleLeaveReview(notification.related_leave_id, false, notification.id)}
                      >
                        ❌ Reject Leave
                      </button>
                    </>
                  )}

                  {/* Permission review */}
                  {notification.type === 'permission_request' && notification.status === 'unread' && user.role === 'Manager' && (
                    <>
                      <button 
                        className="action-button approve-button" 
                        onClick={() => handlePermissionReview(notification.related_permission_id, true, notification.id)}
                      >
                        ✅ Approve Request
                      </button>
                      <button 
                        className="action-button reject-button" 
                        onClick={() => handlePermissionReview(notification.related_permission_id, false, notification.id)}
                      >
                        ❌ Reject Request
                      </button>
                    </>
                  )}

                  {/* Shift swap (user-to-user) */}
                  {notification.type === 'shift_swap_request' && notification.status === 'unread' && (
                    <>
                      <button 
                        className="action-button approve-button" 
                        disabled={reviewingShiftAdjustmentId === notification.related_shift_adjustment_id} 
                        onClick={() => handleShiftSwapReview(notification.related_shift_adjustment_id, true, notification.id)}
                      >
                        {reviewingShiftAdjustmentId === notification.related_shift_adjustment_id ? "Processing..." : "✅ Accept Swap"}
                      </button>
                      <button 
                        className="action-button reject-button" 
                        disabled={reviewingShiftAdjustmentId === notification.related_shift_adjustment_id} 
                        onClick={() => handleShiftSwapReview(notification.related_shift_adjustment_id, false, notification.id)}
                      >
                        {reviewingShiftAdjustmentId === notification.related_shift_adjustment_id ? "Processing..." : "❌ Reject Swap"}
                      </button>
                    </>
                  )}

                  {/* Manager approval */}
                  {["shift_swap_pending_manager_approval", "direct_shift_adjustment_request"].includes(notification.type) &&
                    notification.status === 'unread' &&
                    user.role === 'Manager' && (
                      <>
                        <button 
                          className="action-button approve-button" 
                          disabled={reviewingShiftAdjustmentId === notification.related_shift_adjustment_id} 
                          onClick={() => handleManagerApproval(notification.related_shift_adjustment_id, true, notification.type, notification.id)}
                        >
                          {reviewingShiftAdjustmentId === notification.related_shift_adjustment_id ? "Processing..." : "✅ Approve Request"}
                        </button>
                        <button 
                          className="action-button reject-button" 
                          disabled={reviewingShiftAdjustmentId === notification.related_shift_adjustment_id} 
                          onClick={() => handleManagerApproval(notification.related_shift_adjustment_id, false, notification.type, notification.id)}
                        >
                          {reviewingShiftAdjustmentId === notification.related_shift_adjustment_id ? "Processing..." : "❌ Reject Request"}
                        </button>
                      </>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
