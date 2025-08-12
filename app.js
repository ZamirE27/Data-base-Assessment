import db from './src/db.js';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url'; 
import { uploadCSVBack } from './helpers.js';



const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));


app.use(express.json());

//endopoint upload data
app.post('/uploadCSV', (req, res)=>{
    // the function handles the answer on its own so we just need to call it with the parameters req, res
    uploadCSVBack(req, res);
});

// here we set the query to get the all clients data.
app.get('/client', (req, res)=> {
    const query = `SELECT * FROM clients`
    db.query(query, (err, getRes)=>{
        if(err){
            console.error('ERROR: could not get the database', err.message)
            return req.status(500).json({error: 'could not get the db', details: err.message});
        }
        res.json(getRes);
    });
});

//first query required
app.get('/clientsfq', (req, res) => {
    const query = `SELECT c.client_id, c.name, c.last_name, SUM(bp.amount_paid_by_transaction) AS total_paid FROM clients c JOIN billing b ON c.client_id = b.client_id JOIN billing_paid bp ON b.bill_id = bp.bill_id GROUP BY c.client_id, c.name, c.last_name ORDER BY total_paid DESC;
`
db.query(query, (err, queRes)=>{
    if(err){
        console.error('ERROR could not get the information requested', err.message)
        return req.status(500).json({error: 'Could not get the db', details: err.message});
    };
    res.json(queRes);
    });
});

//third query required
app.get('/clientsq', (req, res) => {
    const  query = `SELECT t.transaction_id, t.transaction_number, pp.platform_name, c.client_id, c.name, c.last_name, b.bill_id FROM transaction t JOIN payment_platforms pp ON t.platform_id = pp.platform_id JOIN billing_paid bp ON t.transaction_id = bp.transaction_id JOIN billing b ON bp.bill_id = b.bill_id JOIN clients c ON b.client_id = c.client_id;`
    db.query(query, (err, queRes)=>{
    if(err){
        console.error('ERROR could not get the information requested', err.message)
        return req.status(500).json({error: 'Could not get the db', details: err.message});
    };
    res.json(queRes);
    });
});


//create endpoint
app.post('/clients', (req, res) => {
    const data = req.body;
    const query = `
        INSERT INTO clients (name,last_name,dni,phone_number,email,address)
        VALUES(?,?,?,?,?,?)
    `;
    const values = [
        data.name, 
        data.last_name, 
        data.dni, 
        data.phone_number, 
        data.email,
        data.address
    ];

    db.query(query, values, (err, dbRes) => {
        if(err){
            console.error('ERROR: could not be created', err.message);
            return res.status(500).json({ error: 'Could not be created', details: err.message });
        }
        res.status(201).json({
            client_id: dbRes.insertId
        });
    });
});
 //update endponit
app.put('/client/:id', (req, res) => {
    const { id } = req.params;
    const data = req.body;

    const query = `
        UPDATE clients
        SET name = ?, last_name = ?, dni = ?, phone_number = ?, email = ?, address = ?
        WHERE client_id = ?
    `;

    const values = [
        data.name, 
        data.last_name, 
        data.dni, 
        data.phone_number, 
        data.email,
        data.address,
        id
    ];

    db.query(query, values, (err, putRes) => {
        if (err) {
            console.error('ERROR: could not be updated', err.message);
            return res.status(500).json({ error: 'could not be updated', details: err.message });
        }

        if (putRes.affectedRows === 0) {
            return res.status(404).json({ error: 'Client not found' });
        }

        res.json({ message: 'Client updated', affectedRows: putRes.affectedRows });
    });
});

//delete endpoint
app.delete('/client/:id', (req, res)=>{
    const {id} = req.params;
    const query = `DELETE FROM clients WHERE client_id = ?`
    db.query(query, [id], (err, delRes)=>{
        if(err){
            console.error('ERROR: could not be deleted', err.message);
            return res.status(500).json({error: 'could not be deleted', details: err.message})
        };
        if(delRes.affectedRows === 0){
            return res.status(404).json({error: 'client not found'});
        };
        res.json({message: 'client successfully deleted'});
    });
});

app.listen(3001, () => {
    console.log("Port running through http://localhost:3001");
});