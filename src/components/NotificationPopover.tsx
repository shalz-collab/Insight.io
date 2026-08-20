import React from 'react';
import { AppNotification } from '../types';
import { 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Sparkles, 
  X,
  CheckCheck
} from 'lucide-react';

interface NotificationPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkAllAsRead: () => void;
}

export const NotificationPopover: React.FC<NotificationPopoverProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllAsRead,
}) => {
  if (!isOpen) return null;

  return (
    <div className="absolute right-4 top-16 z-50 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
      {/* Header */}
      <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#38bdf8]" />
          <span className="font-bold text-xs">DSS Live Activity Stream</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onMarkAllAsRead}
            className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1 hover:underline"
            title="Mark all as read"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark read</span>
          </button>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notification List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 p-1">
        {notifications.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No system notifications yet.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`p-3 text-xs transition-colors rounded-xl m-1 ${
                n.read ? 'bg-white hover:bg-slate-50' : 'bg-sky-50/70 hover:bg-sky-50'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 shrink-0">
                  {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  {n.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-600" />}
                  {n.type === 'ai' && <Sparkles className="w-4 h-4 text-[#187594]" />}
                  {n.type === 'info' && <Info className="w-4 h-4 text-sky-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-slate-800 truncate">{n.title}</span>
                    <span className="text-[10px] text-slate-400 shrink-0">{n.timestamp}</span>
                  </div>
                  <p className="text-slate-600 text-[11px] mt-0.5 leading-relaxed">
                    {n.message}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
