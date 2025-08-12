import mysql from 'mysql2'

//class
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'holaMundo',
    database: 'test_1'
});

//connction
db.connect(err =>{
    if(err){
        console.error("ERROR connecting to mysql ", err);
        return;
    }
    console.log("connected to the data base");
});

export default db;