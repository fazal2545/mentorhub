import React from 'react';

const MemberPopover = ({ user, position, onClose }) => {
    if (!user) return null;

    return (
        <div
            className="member-popover glass-premium"
            style={{
                position: 'fixed',
                top: position.y,
                left: position.x - 320, // Offset to the left of the member list
                zIndex: 2000
            }}
        >
            <div className="popover-banner" style={{ background: user.role === 'mentor' ? 'var(--primary-gradient)' : '#4a5568' }}></div>
            <div className="popover-header">
                <div className={`popover-avatar ${user.role === 'mentor' ? 'mentor-avatar' : ''}`}>
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} alt={user.name} />
                    <span className={`status-dot ${user.status}`}></span>
                </div>
            </div>

            <div className="popover-body">
                <div className="popover-user-info">
                    <h3>{user.name}</h3>
                    <span className="popover-role-badge">{user.role.toUpperCase()}</span>
                </div>

                <div className="popover-divider"></div>

                <div className="popover-section">
                    <h4>ABOUT ME</h4>
                    <p className="popover-bio">{user.bio || "No bio provided"}</p>
                </div>

                <div className="popover-section">
                    <h4>MEMBER SINCE</h4>
                    <p>{new Date(user.joinedAt || Date.now()).toLocaleDateString()}</p>
                </div>
            </div>

            <div className="popover-footer">
                <button className="dm-btn">Send Message</button>
            </div>

            <style jsx>{`
        .member-popover {
          width: 300px;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0,0,0,0.5);
          animation: fadeIn 0.15s ease-out;
        }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        
        .popover-banner { height: 60px; width: 100%; }
        .popover-header { position: relative; padding: 0 1rem; margin-top: -30px; }
        .popover-avatar { width: 80px; height: 80px; position: relative; border-radius: 50%; border: 4px solid #0f172a; overflow: visible; }
        .popover-avatar img { width: 100%; height: 100%; border-radius: 50%; background: #334155; }
        .popover-avatar .status-dot { position: absolute; bottom: 4px; right: 4px; width: 16px; height: 16px; border: 3px solid #0f172a; }
        
        .popover-body { padding: 4rem 1rem 1rem; }
        .popover-user-info h3 { font-size: 1.25rem; font-weight: 800; color: #f8fafc; margin-bottom: 4px; }
        .popover-role-badge { font-size: 0.625rem; font-weight: 800; background: rgba(59, 130, 246, 0.2); color: #3b82f6; padding: 2px 8px; border-radius: 4px; }
        
        .popover-divider { height: 1px; background: rgba(255, 255, 255, 0.05); margin: 1.5rem 0; }
        .popover-section { margin-bottom: 1.25rem; }
        .popover-section h4 { font-size: 0.7rem; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 0.5rem; letter-spacing: 0.05em; }
        .popover-bio { font-size: 0.875rem; color: #cbd5e1; line-height: 1.5; }
        
        .popover-footer { padding: 1rem; background: rgba(0, 0, 0, 0.2); }
        .dm-btn { width: 100%; padding: 8px; border: none; background: #3b82f6; color: white; border-radius: 8px; font-weight: 700; cursor: pointer; }
      `}</style>
        </div>
    );
};

export default MemberPopover;
