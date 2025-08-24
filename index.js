const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require('express');
const app = express();
const path = require("path");
const methodOverride = require('method-override');
const e = require('express');

app.use(methodOverride('_method'));
app.use(express.urlencoded({extended:true}));

// set the view engine to ejs


app.set('view engine', 'ejs');
app.set("views",path.join(__dirname,"/views"));

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    database: 'sigma_app',
    password: `123456`
});

let getRandomUser = () =>{
  return [
    faker.string.uuid(),
    faker.internet.username(), // before version 9.1.0, use userName()
    faker.internet.email(),
    faker.internet.password(),
    
]};



// home route
app.get('/', (req, res) => {
  let q = `SELECT count(*) FROM user`;
  try{
  connection.query(q, (err,result) =>{
    if(err) throw err;
    let count = result[0]["count(*)"];
    res.render("home.ejs",{count});   })
}catch(err){
  console.log(err);
  res.send("DB not working");
}  
});

// show route
app.get(`/user`, (req, res)=>{
  let q = `SELECT * FROM user`;
  try{
  connection.query(q, (err,users) =>{
    if(err) throw err;
    res.render("showusers.ejs",{users});
   })
}catch(err){
  console.log(err);
  res.send("DB not working");
}  
});

// edit route
app.get("/user/:id/edit",(req,res)=>{
  let {id} = req.params;
let q = `SELECT * FROM user WHERE id = '${id}'`;
  try{
  connection.query(q, (err,result) =>{
    if(err) throw err;
    let user = result[0];
    res.render("edit.ejs",{user});
   })
}catch(err){
  console.log(err);
  res.send("DB not working");
}  
});


// update route
app.patch("/user/:id",(req,res)=>{
  let {id} = req.params;
  let {password: formPass, name: newUsername}=req.body;
  
  let q = `SELECT * FROM user WHERE id = '${id}'`;
  try{
  connection.query(q, (err,result) =>{
    if(err) throw err;
    let user = result[0];
    if(formPass != user.password){
      res.send("Wrong password");
    }else{
      let q2 = `UPDATE user SET name = '${newUsername}' WHERE id = '${id}'`;
      connection.query(q2,(err,result2)=>{
        if(err) throw err;
        res.redirect("/user");
      })
    }
   })
}catch(err){
  console.log(err);
  res.send("DB not working");
}  
});






app.get('/add', (req, res) => {
  let q = `INSERT INTO user (id, username, email, password) VALUES (?)`;
  let data = getRandomUser();
  try{
  connection.query(q,[data], (err,result) =>{
    if(err) throw err;
    console.log(result);
    res.send("User added successfully");
   })
}catch(err){
  console.log(err); 
  res.send("DB not working");
}
});

app.get('/home', (req, res) => { 

  res.send("Welcome to home!")
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});



// try{
//   connection.query(q,[data], (err,res) =>{
//     if(err) throw err;
//     console.log(res);
//    })
// }catch(err){
//   console.log(err); 
// }

// connection.end();