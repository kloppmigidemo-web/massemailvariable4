
// This assumes the global XLSX object is available from the CDN script in index.html
declare var XLSX: any;

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const parseEmailsFromExcel = (file: File): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        if (!e.target?.result) {
            return reject(new Error("File could not be read."));
        }

        const data = e.target.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        
        if (!firstSheetName) {
            return reject(new Error("No sheets found in the Excel file."));
        }
        
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" });

        const emails = new Set<string>();
        
        json.forEach((row: any[]) => {
          row.forEach((cell: any) => {
            const cellValue = String(cell).trim();
            if (EMAIL_REGEX.test(cellValue)) {
              emails.add(cellValue.toLowerCase());
            }
          });
        });

        resolve(Array.from(emails));
      } catch (error) {
        console.error("Parsing error:", error);
        reject(new Error("Failed to parse the Excel file. Please ensure it's a valid and unencrypted file."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read the file. It may be corrupted or your browser doesn't have permission."));
    };

    reader.readAsBinaryString(file);
  });
};
