import { useState, useEffect } from 'react';

const RecentActivity = () => {
  const [filter, setFilter] = useState('all');
  const [isExpanded, setIsExpanded] = useState(true);

  const activities = [
    {
      id: 1,
      type: 'mentor',
      title: 'New Mentor Joined',
      description: 'Dr. Emily Rodriguez joined as Data Science mentor',
      time: '2 minutes ago',
      icon: '👨‍🏫',
      color: '#6366f1',
      isNew: true
    },
    {
      id: 2,
      type: 'internship',
      title: 'Internship Posted',
      description: 'Meta is hiring Frontend Developer interns',
      time: '15 minutes ago',
      icon: '💼',
      color: '#8b5cf6',
      isNew: true
    },
    {
      id: 3,
      type: 'student',
      title: 'Student Started Mentorship',
      description: 'Alex Chen began learning Web Development',
      time: '1 hour ago',
      icon: '🎓',
      color: '#ec4899',
      isNew: false
    },
    {
      id: 4,
      type: 'chat',
      title: 'New Chat Message',
      description: 'Sarah: "Thanks for the amazing session today!"',
      time: '2 hours ago',
      icon: '💬',
      color: '#22c55e',
      isNew: false
    },
    {
      id: 5,
      type: 'mentor',
      title: 'Session Completed',
      description: 'John completed React Hooks masterclass',
      time: '3 hours ago',
      icon: '✅',
      color: '#10b981',
      isNew: false
    },
    {
      id: 6,
      type: 'internship',
      title: 'Application Received',
      description: '5 new applications for Backend Developer role',
      time: '5 hours ago',
      icon: '📋',
      color: '#f59e0b',
      isNew: false
    }
  ];

  const filterOptions = [
    { id: 'all', label: 'All Activity', count: activities.length },
    { id: 'mentor', label: 'Mentors', count: activities.filter(a => a.type === 'mentor').length },
    { id: 'internship', label: 'Internships', count: activities.filter(a => a.type === 'internship').length },
    { id: 'student', label: 'Students', count: activities.filter(a => a.type === 'student').length },
    { id: 'chat', label: 'Messages', count: activities.filter(a => a.type === 'chat').length }
  ];

  const filteredActivities = filter === 'all' 
    ? activities 
    : activities.filter(a => a.type === filter);

  const newActivityCount = activities.filter(a => a.isNew).length;

  return (
    <div className="recent-activity-card">
      {/* Header */}
      <div className="activity-header">
        <div className="header-left">
          <h3 className="activity-title">
            <span className="title-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </span>
            Recent Activity
            {newActivityCount > 0 && (
              <span className="activity-badge">{newActivityCount} new</span>
            )}
          </h3>
          <p className="activity-subtitle">Stay updated with latest events</p>
        </div>
        
        <div className="header-actions">
          <button 
            className="expand-btn"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? "Collapse" : "Expand"}
          >
            <svg 
              className={`expand-icon ${isExpanded ? 'expanded' : ''}`}
              viewBox="0 0 20 20" 
              fill="currentColor"
            >
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      {isExpanded && (
        <div className="activity-filters">
          {filterOptions.map((option) => (
            <button
              key={option.id}
              className={`filter-tab ${filter === option.id ? 'active' : ''}`}
              onClick={() => setFilter(option.id)}
            >
              <span className="filter-label">{option.label}</span>
              <span className="filter-count">{option.count}</span>
            </button>
          ))}
        </div>
      )}

      {/* Activity List */}
      {isExpanded && (
        <div className="activity-list">
          {filteredActivities.length > 0 ? (
            filteredActivities.map((activity, index) => (
              <div 
                key={activity.id} 
                className="activity-item"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="activity-indicator" style={{ background: activity.color }}></div>
                
                <div 
                  className="activity-icon-wrapper"
                  style={{ 
                    background: `${activity.color}15`,
                    border: `2px solid ${activity.color}40`
                  }}
                >
                  <span className="activity-emoji">{activity.icon}</span>
                </div>

                <div className="activity-content">
                  <div className="activity-top">
                    <h4 className="activity-item-title">{activity.title}</h4>
                    {activity.isNew && (
                      <span className="new-badge">NEW</span>
                    )}
                  </div>
                  <p className="activity-description">{activity.description}</p>
                  <div className="activity-meta">
                    <span className="activity-time">
                      <svg viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                      {activity.time}
                    </span>
                  </div>
                </div>

                <button className="activity-action" aria-label="View details">
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <h4>No Activities Found</h4>
              <p>Try selecting a different filter</p>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      {isExpanded && (
        <div className="activity-footer">
          <button className="view-all-btn">
            View All Activity
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default RecentActivity;