// All the Backend stuff here
import express from 'express';
import https from 'https';
import { Server } from 'socket.io';
import fs from 'fs';

const app = express();
// openssl req -new -x509 -key key.pem -out cert.pem -days 365
// app.use(middleware)
const httpsServer = https.createServer({
    cert : fs.readFileSync('./cert/server.crt'),
    key: fs.readFileSync('./cert/server.key')
},app);
app.use(express.static('public'));
const io = new Server (httpsServer, {cors: {origin: '*'}});
// if any new user arrives, connection build
//after arrive. it will take some action
//e.g join the meeting
io.on('connection',Socket=>{
    socket.on('join-meeting',()=>{
       const peers= [...io.sockets.sockets.key()].filter(id=>socket.id!==id);
       socket.emit('peers', peers); // event fire 
    })
    socket.on('leave-meeting',()=>{

    });
    socket.on('signal',({to, description, candidate})=>{
        if(to){
            io.to(to).emit('signal', 
                {from: socket.id, description, candidate});
        }
    });
})
httpsServer.listen(1234, err=>{
    if(err){
        console.log('Server Crash ', err);
    }
    else{
        console.log('Server Up and Running ', 'https://localhost:1234');
    }
})
