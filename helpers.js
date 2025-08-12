import fs from 'fs';
import csv from 'csv-parser';
import connection from './src/db.js';
import path from 'path';
import { fileURLToPath } from 'url';

// I define here the __dirname for the ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//here we handle the bulk upload, given some situation to check, like if there's some repeated data, ETC
export const uploadCSVBack = (req, res) => {
    function loadCSVAndInsert(csvPath, validateFn, insertFn, label) {
        return new Promise((resolve, reject) => {
            const records = [];
            console.log(`Starting upload label ${label} from ${csvPath}`);
            fs.createReadStream(csvPath)
                .pipe(csv())
                .on('data', (row) => records.push(row))
                .on('end', async () => {
                    try {
                        console.log(`Archive ${label} readed. Rows: ${records.length}`);
                        let count = 0;
                        for (const record of records) {
                            if (!validateFn(record)) {
                                console.warn(`[${label}] Row ommited due to empty fields:`, record);
                                continue;
                            }
                            await insertFn(record);
                            count++;
                        }
                        console.log(`Upload of ${label} ended. row inserted: ${count}`);
                        resolve();
                    } catch (err) {
                        console.error(`Error processing ${label}:`, err);
                        reject(new Error(`Error in ${label}: ${err.message}`));
                    }
                })
                .on('error', (err) => {
                    console.error(`Error reading the archive ${label}:`, err);
                    reject(new Error(`Error reading ${label}: ${err.message}`));
                });
        });
    }
// here we let the code know the CSV posistion inte my files using the middleware called __diranme, which give to the code that position
    (async () => {
        try {
            //CVS clients upload
            await loadCSVAndInsert(
                path.join(__dirname, 'clients.csv'),
                (client) => client.name && client.last_name && client.dni && client.phone_number && client.email && client.address,
                (client) => {
                    const query = `INSERT INTO clients (name,last_name,dni,phone_number,email,address) VALUES(?,?,?,?,?,?)`;
                    const values = [client.name, client.last_name, client.dni, client.phone_number, client.email, client.address];
                    return new Promise((resolve, reject) => {
                        connection.query(query, values, (err, result) => {
                            if (err) {
                                if (err.code === 'ER_DUP_ENTRY') {
                                    console.warn(`[clients.csv] Duplicate dni: ${client.dni}, skipping.`);
                                    return resolve();
                                }
                                console.error('Error insterting client:', err);
                                return reject(err);
                            }
                            console.log(`Client inserted: ID ${result.insertId}`);
                            resolve();
                        });
                    });
                },
                'clients.csv'
            );
            //CVS payment_platforms upload
            await loadCSVAndInsert(
                path.join(__dirname, 'payment_platforms.csv'),
                (platform) => platform.platform_name,
                (platform) => {
                    const query = `INSERT INTO payment_platforms (platform_name) VALUES(?)`;
                    const values = [platform.platform_name];
                    return new Promise((resolve, reject) => {
                        connection.query(query, values, (err, result) => {
                            if (err) {
                                console.error('Error insterting payment_platform:', err);
                                return reject(err);
                            }
                            console.log(`Payment platform inserted: ID ${result.insertId}`);
                            resolve();
                        });
                    });
                },
                'payment_platforms.csv'
            );

            //CVS transaction_type upload
            await loadCSVAndInsert(
                path.join(__dirname, 'transaction_type.csv'),
                (type) => type.type_name,
                (type) => {
                    const query = `INSERT INTO transaction_type (type_name) VALUES(?)`;
                    const values = [type.type_name];
                    return new Promise((resolve, reject) => {
                        connection.query(query, values, (err, result) => {
                            if (err) {
                                console.error('Error insterting transaction_type:', err);
                                return reject(err);
                            }
                            console.log(`Transaction type inserted: ID ${result.insertId}`);
                            resolve();
                        });
                    });
                },
                'transaction_type.csv'
            );

            //CVS transaction_status upload
            await loadCSVAndInsert(
                path.join(__dirname, 'transaction_status.csv'),
                (status) => status.status_name,
                (status) => {
                    const query = `INSERT INTO transaction_status (status_name) VALUES(?)`;
                    const values = [status.status_name];
                    return new Promise((resolve, reject) => {
                        connection.query(query, values, (err, result) => {
                            if (err) {
                                console.error('Error insterting transaction_status:', err);
                                return reject(err);
                            }
                            console.log(`Transaction status inserted: ID ${result.insertId}`);
                            resolve();
                        });
                    });
                },
                'transaction_status.csv'
            );

             //CVS billing upload
            await loadCSVAndInsert(
                path.join(__dirname, 'billing.csv'),
                (bill) => bill.client_id && bill.bill_number && bill.amount_billed && bill.amount_paid && bill.billing_period,
                (bill) => {
                    const query = `INSERT INTO billing (client_id,bill_number,amount_billed,amount_paid,billing_period) VALUES(?,?,?,?,?)`;
                    const values = [bill.client_id, bill.bill_number, bill.amount_billed, bill.amount_paid, bill.billing_period];
                    return new Promise((resolve, reject) => {
                        connection.query(query, values, (err, result) => {
                            if (err) {
                                console.error('Error insterting billing:', err);
                                return reject(err);
                            }
                            console.log(`billing inserted: ID ${result.insertId}`);
                            resolve();
                        });
                    });
                },
                'billing.csv'
            );

            //CVS transaction upload
            await loadCSVAndInsert(
                path.join(__dirname, 'transaction.csv'),
                (trnc) => trnc.client_id && trnc.transaction_number && trnc.transaction_date && trnc.transaction_time && trnc.amount && trnc.type_id  && trnc.platform_id && trnc.status_id, 
                (trnc) => {
                    const query = `INSERT INTO transaction (client_id,transaction_number,transaction_date,transaction_time,amount,type_id,platform_id,status_id) VALUES(?,?,?,?,?,?,?,?)`;
                    const values = [trnc.client_id, trnc.transaction_number, trnc.transaction_date, trnc.transaction_time, trnc.amount, trnc.type_id, trnc.platform_id, trnc.status_id];
                    return new Promise((resolve, reject) => {
                        connection.query(query, values, (err, result) => {
                            if (err) {
                                console.error('Error insterting transaction:', err);
                                return reject(err);
                            }
                            console.log(`Transaction inserted: ID ${result.insertId}`);
                            resolve();
                        });
                    });
                },
                'transaction.csv'
            );
             //CVS billing_paid upload
            await loadCSVAndInsert(
                path.join(__dirname, 'billing_paid.csv'),
                (billPaid) => billPaid.bill_id && billPaid.transaction_id && billPaid.amount_paid_by_transaction,
                (billPaid) => {
                    const query = `INSERT INTO billing_paid (bill_id,transaction_id,amount_paid_by_transaction) VALUES(?,?,?)`;
                    const values = [billPaid.bill_id, billPaid.transaction_id, billPaid.amount_paid_by_transaction];
                    return new Promise((resolve, reject) => {
                        connection.query(query, values, (err, result) => {
                            if (err) {
                                console.error('Error insterting billing paid:', err);
                                return reject(err);
                            }
                            console.log(`billing paid inserted: ID ${result.insertId}`);
                            resolve();
                        });
                    });
                },
                'billing_paid.csv'
            );
            
            // we handle the response and any error it might get
            res.status(200).json({ message: 'Data successfully uploaded from all CSVs' });
        } catch (err) {
            console.error('ERROR during the masive load:', err);
            if (!res.headersSent) {
                res.status(500).json({ error: 'ERROR processing the CSV archive', details: err.message });
            }
        }
    })();
};