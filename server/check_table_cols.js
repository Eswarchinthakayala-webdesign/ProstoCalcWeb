const db = require('./db');

async function checkCols() {
    try {
        const [rows] = await db.query('DESCRIBE treatment_catalog');
        console.log("COLUMNS IN treatment_catalog:");
        rows.forEach(r => console.log(`- ${r.Field} (${r.Type})`));
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

checkCols();
