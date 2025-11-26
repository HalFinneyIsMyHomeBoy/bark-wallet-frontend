import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../contexts/NotificationContext';
import { X, CheckCircle2, Info, AlertCircle, AlertTriangle } from 'lucide-react';

export default function NotificationContainer() {
  const { notifications, removeNotification } = useNotifications();
  const navigate = useNavigate();

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-green-300" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-300" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-300" />;
      default:
        return <Info className="h-5 w-5 text-blue-300" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-900 border-green-700';
      case 'error':
        return 'bg-red-900 border-red-700';
      case 'warning':
        return 'bg-yellow-900 border-yellow-700';
      default:
        return 'bg-blue-900 border-blue-700';
    }
  };

  const getTextColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'text-green-100';
      case 'error':
        return 'text-red-100';
      case 'warning':
        return 'text-yellow-100';
      default:
        return 'text-blue-100';
    }
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`${getBgColor(notification.type)} border rounded-lg shadow-lg p-4 flex items-start gap-3 animate-in cursor-pointer hover:shadow-xl transition-shadow`}
          onClick={() => {
            navigate('/history');
            removeNotification(notification.id);
          }}
        >
          <div className="flex-shrink-0 mt-0.5">
            {getIcon(notification.type)}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className={`font-bold text-base ${getTextColor(notification.type)}`}>
              {notification.title}
            </h4>
            <p className={`text-sm mt-1 ${getTextColor(notification.type)} font-medium`}>
              {notification.message}
            </p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeNotification(notification.id);
            }}
            className={`flex-shrink-0 ${getTextColor(notification.type)} opacity-70 hover:opacity-100 transition-opacity`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      ))}
    </div>
  );
}

