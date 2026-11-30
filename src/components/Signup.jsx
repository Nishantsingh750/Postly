import {useState} from 'react'
import authService from '../appwrite/auth'
import {Link ,useNavigate} from 'react-router-dom'
import {login} from '../Store/authSlice.js'
import {Button, Input} from './index.js'
import AuthShell from './AuthShell'
import {useDispatch} from 'react-redux'
import {useForm} from 'react-hook-form'

function Signup() {
  const navigate = useNavigate();
  const [error, setError] = useState();
  const dispatch = useDispatch();
  const { register, handleSubmit } = useForm();
  const create = async (data) => {
    setError("");
    try {
      const userData = await authService.createAccount(data);
      if (userData) {
        const userData = await authService.getCurrentUser();
        if (userData) dispatch(login(userData));
        navigate("/");
      }
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle={<>Already on Postly?{" "}<Link to="/login" className="font-semibold text-brand hover:underline">Log in</Link></>}
    >
      {error && <p role="alert" className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      <form onSubmit={handleSubmit(create)} className="mt-8 space-y-5">
        <Input label="Full name" placeholder="Your name" {...register("name",{ required:true })} />
        <Input label="Email" placeholder="you@example.com" type="email" {...register("email",{
          required: true,
          validate: {
            matchpattern: (value) =>{
              /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(value) || "email address must be a valid address"
            }
          }
        })} />
        <Input label="Password" type="password" placeholder="Choose a password" {...register("password",{ required: true })} />
        <Button type="submit" className="w-full py-3.5 text-base">Create account</Button>
      </form>
    </AuthShell>
  );
}

export default Signup;
