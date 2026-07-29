import * as XLSX from "xlsx"; // ES Module syntax


export const exportToXLSX = (devices: any, callback?: any) => {
  const deviceData = callback ? callback(devices) : devices;
    

  const worksheet = XLSX.utils.json_to_sheet(deviceData);

  // Create a new workbook and append the worksheet
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  // Export to Excel file
  XLSX.writeFile(workbook, "DeviceInventory.xlsx");
};
