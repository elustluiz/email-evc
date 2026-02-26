const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

// This will temporarily store who opened your emails
let openedEmails = [];

// This is the raw data for a 1x1 transparent, invisible image
const pixel = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

// The route that goes inside your email body
app.get('/track', (req, res) => {
    const email = req.query.e;
    
    // If we haven't seen this email yet, save it!
    if (email && !openedEmails.some(item => item.email === email)) {
        openedEmails.push({ email: email, time: new Date().toLocaleString() });
        console.log(`👀 OPENED: ${email}`);
    }

    // Send the invisible image back so the email client doesn't break
    res.writeHead(200, {
        'Content-Type': 'image/gif',
        'Content-Length': pixel.length,
        'Cache-Control': 'no-cache, no-store, must-revalidate' // Forces them to re-download it
    });
    res.end(pixel);
});

// The Dashboard route for you to check your stats
app.get('/', (req, res) => {
    let html = `
        <body style="font-family: sans-serif; padding: 40px; background: #f4f4f4;">
        <div style="max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <h1 style="color: #0d6efd;">📊 Tracker Dashboard</h1>
            <p><strong>Total Unique Opens:</strong> ${openedEmails.length}</p>
            <hr />
            <ul style="list-style: none; padding: 0;">
    `;
    openedEmails.forEach(item => {
        html += `<li style="padding: 10px 0; border-bottom: 1px solid #eee;">✅ <b>${item.email}</b> <span style="color: gray; font-size: 12px; float: right;">${item.time}</span></li>`;
    });
    html += `</ul></div></body>`;
    res.send(html);
});

app.listen(port, () => console.log(`🚀 Tracking Server running on port ${port}`));
