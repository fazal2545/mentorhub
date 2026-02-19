import React from 'react';
import "../styles/activity-card.css";

const ActivityCard = ({ activities = [] }) => {
  // Use provided activities or use defaults
  const defaultActivities = [
    {
      id: 'activity-1',
      type: 'mentor',
      user: 'Sarah Chen',
      action: 'accepted mentorship request',
      time: '5 minutes ago',
      avatar: '👩‍🏫',
      status: 'success'
    },
    {
      id: 'activity-2',
      type: 'application',
      user: 'Marcus Rodriguez',
      action: 'applied to Software Engineering Intern',
      time: '12 minutes ago',
      avatar: '👨‍💻',
      status: 'info'
    },
    {
      id: 'activity-3',
      type: 'message',
      user: 'Emily Watson',
      action: 'sent you a message',
      time: '24 minutes ago',
      avatar: '👩',
      status: 'primary'
    },
    {
      id: 'activity-4',
      type: 'session',
      user: 'David Park',
      action: 'completed mentoring session',
      time: '1 hour ago',
      avatar: '🎓',
      status: 'success'
    },
    {
      id: 'activity-5',
      type: 'review',
      user: 'Jessica Liu',
      action: 'left a 5-star review',
      time: '2 hours ago',
      avatar: '⭐',
      status: 'warning'
    }
  ];

  const displayActivities = activities?.length > 0 ? activities : defaultActivities;

  return (
    <div className="activity-feed">
      {displayActivities && displayActivities.length > 0 ? (
        displayActivities.map((activity, index) => {
          const uniqueId = activity._id || activity.id || `activity-${index}`;
          const animationDelay = `${index * 0.1}s`;

          // Map new format to display format
          const actionText = activity.action || activity.description || "";
          const type = activity.type || "general";
          let avatar = activity.avatar;
          let statusColor = activity.status || "primary";

          if (!avatar) {
            if (type === "login") { avatar = "🔐"; statusColor = "primary"; }
            else if (type === "registration") { avatar = "✨"; statusColor = "success"; }
            else if (type === "mentor") { avatar = "👩‍🏫"; statusColor = "success"; }
            else if (type === "application") { avatar = "👨‍💻"; statusColor = "info"; }
            else { avatar = "🔔"; statusColor = "primary"; }
          }

          const timeText = activity.time || (activity.timestamp ? new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now");

          return (
            <div
              key={uniqueId}
              className="activity-item"
              style={{ animationDelay }}
            >
              <div className={`activity-avatar activity-${statusColor}`}>
                <span>{avatar}</span>
              </div>
              <div className="activity-content">
                <p className="activity-text">
                  <span className="activity-user">{activity.user}</span>{' '}
                  <span className="activity-action">{actionText}</span>
                </p>
                <span className="activity-time">{timeText}</span>
              </div>
              <div className="activity-indicator">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M7.5 10L9.16667 11.6667L12.5 8.33333M18.3333 10C18.3333 14.6024 14.6024 18.3333 10 18.3333C5.39763 18.3333 1.66667 14.6024 1.66667 10C1.66667 5.39763 5.39763 1.66667 10 1.66667C14.6024 1.66667 18.3333 5.39763 18.3333 10Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          );
        })
      ) : (
        <div className="empty-activities">
          <p>No recent activities</p>
        </div>
      )}
    </div>
  );
};

export default ActivityCard;