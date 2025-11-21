
import React from 'react';

interface EmailListProps {
  emails: string[];
}

export const EmailList: React.FC<EmailListProps> = ({ emails }) => {
  return (
    <div className="mt-4">
      <h3 className="text-lg font-semibold text-gray-700 mb-2">
        Found {emails.length} Emails
      </h3>
      <div className="max-h-60 overflow-y-auto bg-gray-50 rounded-lg p-3 border border-gray-200">
        <ul className="space-y-1">
          {emails.map((email, index) => (
            <li key={index} className="text-sm text-gray-600 truncate p-1">
              {email}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
