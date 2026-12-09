import Logo from "../images/logo.jpeg"
import { initializeApp } from "firebase/app"
import { createUserWithEmailAndPassword, } from "firebase/auth"
import { auth } from "../firebase/firebase"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
const Signup = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [message, setMessage] = useState("")
    const navigate = useNavigate()
    const Signup = async (e) => {
        e.preventDefault()
        try {
            const usercredentials = await createUserWithEmailAndPassword(auth, email, password);
            setMessage("sign up sucessfully")
            console.log(usercredentials.user)
            navigate('/admin/login')

        }
        catch (error) {
                console.error("Firebase signup failed:", error.code, error.message);
            if (error.code === "auth/email-already-in-use") {
                setMessage("Email already exists");
            } else if (error.code === "auth/weak-password") {
                setMessage("Password must be at least 6 characters");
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
                <p className="text-center fs-4 fw-bold mb-5">PGI ADMIN SIGNUP</p>
                <label className="mt-2">Email</label>
                <input value={email} placeholder="Email " onChange={(e) => setEmail(e.target.value)} className="my-3 w-100"></input>
                <label className="mt-2">Password</label>
                <input placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="my-3 w-100"></input>
                <button type="submit" onClick={Signup} className="w-50 border border-0 mx-auto text-white rounded-2" style={{ background: "navy" }}>Create Admin</button>

            </div>
        </div>
    </>
}
export default Signup