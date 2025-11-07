let localStream ;
let socket ;
let peers ={};
async function joinMeeting(){
    console.log('Join Meeting Call');
    // this is the code for camera and local stream
    localStream =  await navigator.mediaDevices
      .getUserMedia({audio:true,
        video:{facingMode:'user'} }) ;
        const video = document.querySelector('#local-video');
        video.srcObject = localStream;
        video.muted = true;
        video.playsInline = true;

        // this is for socket + webrtc
        socket = io();
        registerSocketEvents();
        socket.emit('join-meeting'); //event fire 

}


function registerSocketEvents(){
  socket.on('peers', async (peers)=>{
    for(let id of peers){
      const pc = makePeerConnection(id);
      pc.setLocalDescription(await pc.createOffer()); //SD
      socket.emit('signal', {to: id, description: pc.localDescription});
    }
  });
  socket.on('signal', async({from, description, candidate})=>{
      const pc = makePeerConnection(from);
      if(description){
        if(description.type==='offer'){
          pc.setRemoteDescription(description);
          pc.setLocalDescription( await pc.createAnswer());
            socket.emit('signal', {to: from, description: pc.localDescription});

        }
        else{
          await pc.setRemoteDescription(description);
        }
      }
      //ICE
      if(candidate){
        await pc.addIceCandidate(candidate);
      }
  });
} // function ends

function makePeerConnection(id){
  // already peer connection
  if(peers[id]){
    return peers[id];

  }
  // new connection create
  const pc = new RTCPeerConnection({
    iceServers: [{urls: 'stun:stun.l.google.com:19302'}]
  })
  // getTracks() :AUDIO + VIDEO
  localStream.getTracks().forEach(track=>{
    pc.addTrack(track, localStream);
  });
  pc.onicecandidate = e=>{
    if(e.candidate){
      socket.emit('signal', {to: id, candidate: e.candidate});
    }
  };
  //dynamic video tag for peers
  pc.ontrack = e=>{
    let v = document.getElementById("v" + id);
    v.id = "v" + id;
    v.autoplay = true;
    v.playsInline = true;
    v.className = "tile";
    document.getElementById('grid').appendChild(v);
  }
  v.srcObject = e.streams[0];
}
