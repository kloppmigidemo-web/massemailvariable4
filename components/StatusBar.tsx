
import React from 'react';
import { AppStatus } from '../types';
import { CheckIcon, ErrorIcon, Spinner } from '../constants';

interface StatusBarProps {
  status: AppStatus;
  error: string | null;
  sentCount: number;
  totalCount: number;
}

export const StatusBar: React.FC<StatusBarProps> = ({ status, error, sentCount, totalCount }) => {
  const getStatusContent = () => {
    switch (status) {
      case AppStatus.IDLE:
        return <p>Please upload an Excel file to begin.</p>;
      case AppStatus.PARSING:
        return (
          <div className="flex items-center gap-2">
            <Spinner />
            <span>Parsing file...</span>
          </div>
        );
      case AppStatus.PARSED:
        return (
          <div className="flex items-center gap-2 text-green-600">
            {CheckIcon}
            <span>Ready to send {totalCount} emails.</span>
          </div>
        );
      case AppStatus.SENDING:
        return (
          <div className="w-full">
            <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                    <Spinner />
                    <span>Sending emails...</span>
                </div>
                <span className="text-sm font-medium">{sentCount} / {totalCount}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-blue-600 h-2.5 rounded-full transition-width duration-300"
                style={{ width: `${(sentCount / totalCount) * 100}%` }}
              ></div>
            </div>
          </div>
        );
      case AppStatus.SENT:
        return (
          <div className="flex items-center gap-2 text-green-600">
            {CheckIcon}
            <span>Successfully sent {totalCount} emails.</span>
          </div>
        );
      case AppStatus.ERROR:
        return (
          <div className="flex items-center gap-2 text-red-600">
            {ErrorIcon}
            <span>{error || 'An unknown error occurred.'}</span>
          </div>
        );
      default:
        return null;
    }
  };

  const bgColorClass = status === AppStatus.ERROR ? 'bg-red-100 border-red-300 text-red-800' : 'bg-gray-100 border-gray-300 text-gray-700';

  if (status === AppStatus.IDLE) return null;

  return (
    <div className={`p-4 rounded-lg border text-sm transition-colors duration-300 ${bgColorClass}`}>
      {getStatusContent()}
    </div>
  );
};
