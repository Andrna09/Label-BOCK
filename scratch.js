const { google } = require('googleapis');

async function test() {
  const saEmail = process.env.SA_EMAIL;
  const saPrivateKey = process.env.SA_PRIVATE_KEY;
  const sheetId = process.env.GSHEET_ID;

  console.log("Checking credentials...");
  console.log("Email:", saEmail);
  console.log("Sheet ID:", sheetId);

  if (!saEmail || !saPrivateKey || !sheetId) {
    console.error("Missing credentials");
    return;
  }

  const formattedPrivateKey = saPrivateKey.replace(/\\n/g, '\n');

  try {
    const auth = new google.auth.JWT({
      email: saEmail,
      key: formattedPrivateKey,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    
    console.log("Fetching Users tab...");
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "'Users'!A:G",
    });

    console.log("Success! Data:");
    console.log(response.data.values);
  } catch (err) {
    console.error("Error from Google API:");
    console.error(err.message);
  }
}

test();
