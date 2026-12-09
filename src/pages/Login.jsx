import Logo from "../images/logo.jpeg"
import { initializeApp } from "firebase/app"
import { auth } from "../firebase/firebase"
import { signInWithEmailAndPassword } from "firebase/auth"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
const Login = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword]= useState('')
    const [message,setMessage]=useState("")
    const navigate = useNavigate()
    const Login=async(e)=>{
        e.preventDefault()
       try{
        const usercredential =  await signInWithEmailAndPassword(auth,email,password);
            setMessage("login successful")
            console.log(usercredential.user)
            navigate('/admin')
       }catch(error){
        if (error.code === "auth/invalid-credential") {
                setMessage("Incorrect email or password");
            } else if (error.code === "auth/invalid-email") {
                setMessage("Invalid email address");
            } else {
                setMessage(error.message);
            }
       }
    }
    return <>
        <div className="min-vh-100 d-flex justify-content-center align-items-center">
            <div className="col-lg-6 col-11 mx-auto border d-flex flex-column  px-4 py-5 rounded-4" style={{}}>
                <img style={{ width: "50px", height: "50px", borderRadius: "30px" }} className="d-block mx-auto" src={Logo} alt="PGI logo" />
                <p className="text-center fs-4 fw-bold mb-5">PGI ADMIN LOGIN</p>
                <label className="mt-2">Email</label>
                <input placeholder="Email " value={email} onChange={(e)=>setEmail(e.target.value)} className="my-3 w-100 "></input>
                <label className="mt-2">Password</label>
                <input placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} className="my-3 w-100"></input>
                <button type="submit" onClick={Login} className="w-50 border border-0 mx-auto text-white rounded-2" style={{ background: "navy" }}>Login</button>
                <p className="text-danger w-20 mx-auto mt-3"> Forgot Password?</p>

            </div>
        </div>

    </>
}
export default Login