/**
 * Google Apps Script (Code.gs)
 * 
 * Sila salin kod ini ke dalam Google Apps Script anda jika anda ingin menggunakan
 * Google Sheets sebagai backend secara langsung.
 */

const SHEET_ID = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
const SHEET_NAME = "Registrations";

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
      .setTitle('Sistem Pendaftaran Kejohanan')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow([
      "Timestamp", "Kategori", "Nama Pengurus", "No Phone Pengurus", "Nama Sekolah",
      "Nama Pemain 1", "No IC Pemain 1",
      "Nama Pemain 2", "No IC Pemain 2",
      "Nama Pemain 3", "No IC Pemain 3",
      "Nama Pemain 4", "No IC Pemain 4",
      "Nama Pemain 5", "No IC Pemain 5"
    ]);
  }
}

function saveRegistration(data) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(SHEET_NAME);
  
  // Basic duplicate check
  const values = sheet.getDataRange().getValues();
  const icList = [];
  for(let i=1; i<values.length; i++) {
    for(let j=6; j<=14; j+=2) {
      if(values[i][j]) icList.push(values[i][j].toString());
    }
  }
  
  const newIcs = [data.player1_ic, data.player2_ic, data.player3_ic, data.player4_ic, data.player5_ic].filter(ic => ic);
  for(let ic of newIcs) {
    if(icList.includes(ic.toString())) {
      throw new Error("Pemain dengan No IC " + ic + " sudah berdaftar.");
    }
  }

  sheet.appendRow([
    new Date(),
    data.category,
    data.manager_name,
    data.manager_phone,
    data.school_name,
    data.player1_name || "", data.player1_ic || "",
    data.player2_name || "", data.player2_ic || "",
    data.player3_name || "", data.player3_ic || "",
    data.player4_name || "", data.player4_ic || "",
    data.player5_name || "", data.player5_ic || ""
  ]);
  
  return { success: true };
}

function getDashboardStats() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  
  const stats = {
    total: data.length - 1,
    byCategory: {}
  };
  
  for(let i=1; i<data.length; i++) {
    const cat = data[i][1];
    stats.byCategory[cat] = (stats.byCategory[cat] || 0) + 1;
  }
  
  const byCategoryArray = Object.keys(stats.byCategory).map(key => ({
    category: key,
    count: stats.byCategory[key]
  }));
  
  return {
    total: stats.total,
    byCategory: byCategoryArray
  };
}

function getPlayerList(category) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  
  let result = [];
  for(let i=1; i<data.length; i++) {
    if(!category || category === "Semua" || data[i][1] === category) {
      let obj = { id: i };
      headers.forEach((h, index) => {
        const key = h.toLowerCase().replace(/ /g, '_');
        obj[key] = data[i][index];
      });
      result.push(obj);
    }
  }
  
  return result.reverse();
}
