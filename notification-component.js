// Custom Notification Component
class NotificationComponent {
    constructor() {
        this.container = null;
        this.notifications = [];
        this.init();
    }

    init() {
        // Create container for notifications
        this.container = document.createElement('div');
        this.container.id = 'notification-container';
        this.container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            max-width: 400px;
            pointer-events: none;
        `;
        document.body.appendChild(this.container);
    }

    show(options = {}) {
        const {
            title = 'Notification',
            body = '',
            icon = null,
            duration = 5000,
            actions = [],
            onClick = null,
            onClose = null
        } = options;

        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'custom-notification';
        notification.style.cssText = `
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            padding: 16px;
            margin-bottom: 12px;
            display: flex;
            gap: 12px;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
            pointer-events: auto;
            cursor: pointer;
        `;

        // Build notification content
        let content = '';

        if (icon) {
            content += `
                <div style="flex-shrink: 0;">
                    <img
                        src="${icon}"
                        alt="icon"
                        style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover;"
                        onerror="this.style.display='none'; this.parentElement.style.display='none';"
                    />
                </div>
            `;
        }

        content += `
            <div style="flex: 1; min-width: 0;">
                <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px; color: #1a1a1a;">
                    ${this.escapeHtml(title)}
                </div>
                <div style="font-size: 13px; color: #666; line-height: 1.4;">
                    ${this.escapeHtml(body)}
                </div>
                ${actions.length > 0 ? `
                    <div style="display: flex; gap: 8px; margin-top: 12px;">
                        ${actions.map((action, index) => `
                            <button
                                class="notification-action"
                                data-action="${action.action}"
                                style="
                                    padding: 6px 12px;
                                    border: 1px solid #ddd;
                                    background: white;
                                    border-radius: 4px;
                                    font-size: 12px;
                                    cursor: pointer;
                                    transition: background 0.2s;
                                "
                                onmouseover="this.style.background='#f5f5f5'"
                                onmouseout="this.style.background='white'"
                            >
                                ${this.escapeHtml(action.title)}
                            </button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
            <button
                class="notification-close"
                style="
                    flex-shrink: 0;
                    background: none;
                    border: none;
                    font-size: 20px;
                    line-height: 1;
                    cursor: pointer;
                    color: #999;
                    padding: 0;
                    width: 24px;
                    height: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                "
                onmouseover="this.style.color='#333'"
                onmouseout="this.style.color='#999'"
            >
                ×
            </button>
        `;

        notification.innerHTML = content;

        // Handle click on notification
        notification.addEventListener('click', (e) => {
            if (!e.target.classList.contains('notification-close') &&
                !e.target.classList.contains('notification-action')) {
                if (onClick) onClick();
            }
        });

        // Handle action buttons
        const actionButtons = notification.querySelectorAll('.notification-action');
        actionButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = actions.find(a => a.action === button.dataset.action);
                if (action && action.onClick) {
                    action.onClick();
                }
                this.close(notification, onClose);
            });
        });

        // Handle close button
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.close(notification, onClose);
        });

        // Add to container
        this.container.appendChild(notification);
        this.notifications.push(notification);

        // Animate in
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 10);

        // Auto close after duration
        if (duration > 0) {
            setTimeout(() => {
                this.close(notification, onClose);
            }, duration);
        }

        return notification;
    }

    close(notification, callback) {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';

        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
            this.notifications = this.notifications.filter(n => n !== notification);
            if (callback) callback();
        }, 300);
    }

    closeAll() {
        this.notifications.forEach(notification => {
            this.close(notification);
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Create global instance
const notificationComponent = new NotificationComponent();
