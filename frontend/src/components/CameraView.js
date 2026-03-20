import React,{useRef,useEffect} from "react";
import Webcam from "react-webcam";
import axios from "axios";

const API="http://127.0.0.1:9000";

function CameraView({onResult}){

const webcamRef=useRef(null);

const capture=async()=>{

 if(!webcamRef.current)return;

 const image=webcamRef.current.getScreenshot();

 if(!image)return;

 const user=localStorage.getItem("user")||"demo";
 const language=localStorage.getItem("language")||"en";

 try{

 const res=await axios.post(`${API}/predict`,{
 image,
 user,
 language
 });

 if(onResult)onResult(res.data);

 }catch(err){

 console.log(err);

 }

};

useEffect(()=>{

 const interval=setInterval(capture,100);

 return()=>clearInterval(interval);

},[]);

return(

<Webcam
ref={webcamRef}
screenshotFormat="image/jpeg"
width={640}
height={480}
/>

);

}

export default CameraView;