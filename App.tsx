
import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { EmailList } from './components/EmailList';
import { StatusBar } from './components/StatusBar';
import { parseEmailsFromExcel } from './services/excelParser';
import { sendMassEmails } from './services/emailService';
import { AppStatus } from './types';
import { EmailIcon } from './constants';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [emails, setEmails] = useState<string[]>([]);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [sentCount, setSentCount] = useState(0);

  const resetState = () => {
    setFile(null);
    setEmails([]);
    setError(null);
    setSentCount(0);
    setStatus(AppStatus.IDLE);
  };

  const handleFileSelect = useCallback(async (selectedFile: File | null) => {
    if (!selectedFile) {
        resetState();
        return;
    }
    
    setFile(selectedFile);
    setEmails([]);
    setError(null);
    setSentCount(0);
    setStatus(AppStatus.PARSING);

    try {
      const parsedEmails = await parseEmailsFromExcel(selectedFile);
      if (parsedEmails.length === 0) {
        setError("No valid email addresses found in the Excel file. Please check the file content and format.");
        setStatus(AppStatus.ERROR);
        setFile(null); // Clear invalid file
      } else {
        setEmails(parsedEmails);
        setStatus(AppStatus.PARSED);
      }
    } catch (err: any) {
      setError(err.message || "An unknown error occurred during parsing.");
      setStatus(AppStatus.ERROR);
      setFile(null); // Clear invalid file
    }
  }, []);

  const handleSubmit = useCallback(async () => {
    if (emails.length === 0 || status !== AppStatus.PARSED) {
      setError("No emails to send or app is not ready.");
      setStatus(AppStatus.ERROR);
      return;
    }

    setStatus(AppStatus.SENDING);
    setError(null);
    setSentCount(0);

    try {
      const result = await sendMassEmails(emails);
      setSentCount(result.sentCount || 0);

      if (result.success) {
        setStatus(AppStatus.SENT);
      } else {
        setError(result.message);
        setStatus(AppStatus.ERROR);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while sending emails.");
      setStatus(AppStatus.ERROR);
    }
  }, [emails, status]);

  const isButtonDisabled = status !== AppStatus.PARSED && status !== AppStatus.SENDING;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 tracking-tight">Mass Email Sender</h1>
          <p className="text-gray-500 mt-2">Upload an Excel file, and we'll handle the rest.</p>
        </header>

        <main className="bg-white rounded-xl shadow-lg p-6 sm:p-8 space-y-6">
          {status !== AppStatus.SENT ? (
            <>
              <FileUpload onFileSelect={handleFileSelect} currentFile={file} />
              
              {emails.length > 0 && status !== AppStatus.SENDING && (
                <EmailList emails={emails} />
              )}

              <div className="pt-4">
                <button
                  onClick={handleSubmit}
                  disabled={isButtonDisabled || status === AppStatus.SENDING}
                  className={`w-full flex items-center justify-center gap-2 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 focus:outline-none focus:ring-4 ${
                    (isButtonDisabled || status === AppStatus.SENDING)
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-300'
                  }`}
                >
                  {EmailIcon}
                  {status === AppStatus.SENDING ? 'Sending...' : `Send Emails to ${emails.length} contacts`}
                </button>
              </div>
            </>
          ) : (
            <div className="text-center py-10">
                <h2 className="text-2xl font-semibold text-green-600">All Done!</h2>
                <p className="text-gray-600 mt-2">{sentCount} of {emails.length} emails were sent successfully.</p>
                <button
                onClick={resetState}
                className="mt-6 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-300 focus:outline-none focus:ring-4 focus:ring-gray-300"
              >
                Send Another Batch
              </button>
            </div>
          )}
        </main>
        
        <footer className="mt-6">
            <StatusBar
                status={status}
                error={error}
                sentCount={sentCount}
                totalCount={emails.length}
            />
        </footer>
      </div>
    </div>
  );
}