import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Footer } from "@/components/ui/footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, User, GraduationCap, Mail, School, Calendar, IdCard } from "lucide-react";

interface AuthPageProps {
onBack: () => void;
onLogin: (userType: 'student' | 'teacher', userData: any) => void;
}

const AuthPage = ({ onBack, onLogin }: AuthPageProps) => {
const [activeTab, setActiveTab] = useState("login");
const [userType, setUserType] = useState<'student' | 'teacher'>('student');
const [formData, setFormData] = useState({
name: "",
email: "",
mobile: "",
password: "",
confirmPassword: "",
school: "",
class: "",
dob: "",
subjects: "General",
experience: "0 years"
});

const [otp, setOtp] = useState("");
const [otpSent, setOtpSent] = useState(false);

// Reset form when switching user type
const handleUserTypeChange = (type: 'student' | 'teacher') => {
setUserType(type);
setFormData(prev => ({
...prev,
class: type === 'student' ? prev.class : '',
dob: type === 'student' ? prev.dob : '',
subjects: type === 'teacher' ? prev.subjects : '',
experience: type === 'teacher' ? prev.experience : ''
}));
};

const handleInputChange = (field: string, value: string) => {
setFormData(prev => ({
...prev,
[field]: value,
}));
};

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    // ===== REGISTER =====
    if (activeTab === "register") {
      if (!formData.name || !formData.email || !formData.school) {
        alert("Please fill in all required fields");
        return;
      }

      const res = await fetch("http://localhost:4000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          mobile: formData.mobile,
          type: userType,
          school: formData.school,
          ...(userType === "student"
            ? { class: formData.class, dob: formData.dob }
            : {
                subjects: formData.subjects || "General",
                experience: formData.experience || "0 years",
              }),
        }),
      });

      const response = await res.json();
      if (!res.ok) {
        throw new Error(response.error || "Registration failed");
      }

      alert("Registered successfully. Please verify OTP.");
      return;
    }

    // ===== LOGIN =====
    if (activeTab === "login") {
      if (!formData.email || !formData.password) {
        alert("Please enter both email and password");
        return;
      }

      const res = await fetch("http://localhost:4000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          type: userType,
        }),
      });

      const response = await res.json();
      if (!res.ok) {
        throw new Error(response.error || "Login failed");
      }

      onLogin(userType, response);
    }
  } catch (err) {
    alert(err instanceof Error ? err.message : "Operation failed");
    console.error(err);
  }
};

// ===== OTP SEND FUNCTION =====
const sendOtp = async () => {
if (!formData.email) {
alert("Please enter email and mobile number");
return;
}

try {
await fetch("http://localhost:4000/send-otp", {
method: "POST",
headers: {
"Content-Type": "application/json",
},
body: JSON.stringify({
email: formData.email,
mobile: formData.mobile,
}),
});

setOtpSent(true);  
alert("OTP sent to Email and Mobile");

} catch (error) {
alert("Failed to send OTP");
console.error(error);
}
};

const verifyOtp = async () => {
try {
const res = await fetch("http://localhost:4000/verify-otp", {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({
email: formData.email,
mobile: formData.mobile,
otp: otp,
}),
});

if (!res.ok) {  
  alert("Invalid OTP");  
  return;  
}  

alert("OTP verified successfully");  
onLogin(userType, formData); // FIRST LOGIN UNLOCK

} catch (err) {
alert("OTP verification failed");
console.error(err);
}
};

return (
<div className="min-h-screen bg-gradient-to-br from-background to-muted flex flex-col">
<div className="flex-1 flex items-center justify-center p-4">
<div className="storybook-page max-w-md w-full rounded-3xl p-8 book-open relative bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/50">
<Button  
variant="ghost"  
onClick={onBack}  
className="absolute top-4 left-4 p-2"  
>
<ArrowLeft className="w-5 h-5" />
</Button>

<div className="text-center mb-8">  
      <h2 className="text-3xl font-bold text-primary mb-2">Welcome Back!</h2>  
      <p className="text-muted-foreground">Choose your learning journey</p>  
    </div>  

    {/* User Type Selection */}  
    <div className="grid grid-cols-2 gap-3 mb-6">  
      <Button  
        variant={userType === 'student' ? 'default' : 'outline'}  
        onClick={() => handleUserTypeChange('student')}  
        className="flex flex-col gap-2 h-auto py-4"  
      >  
        <GraduationCap className="w-6 h-6" />  
        <span>Student</span>  
      </Button>  
      <Button  
        variant={userType === 'teacher' ? 'default' : 'outline'}  
        onClick={() => handleUserTypeChange('teacher')}  
        className="flex flex-col gap-2 h-auto py-4"  
      >  
        <User className="w-6 h-6" />  
        <span>Teacher</span>  
      </Button>  
    </div>  

    <Tabs value={activeTab} onValueChange={setActiveTab}>  
      <TabsList className="grid w-full grid-cols-2">  
        <TabsTrigger value="login">Login</TabsTrigger>  
        <TabsTrigger value="register">Register</TabsTrigger>  
      </TabsList>  

      <TabsContent value="login" className="space-y-4">  
        <form onSubmit={handleSubmit} className="space-y-4">  
          <div>  
            <Label htmlFor="loginEmail">  
              <Mail className="w-4 h-4 inline mr-2" />  
              Email  
            </Label>  
            <Input  
              id="loginEmail"  
              type="email"  
              value={formData.email}  
              onChange={(e) => handleInputChange('email', e.target.value)}  
              placeholder="your.email@example.com"  
              required  
            />  
          </div>  
          <div>  
            <Label htmlFor="loginPassword">  
               Password  
            </Label>  
            <Input  
              id="loginPassword"  
              type="password"  
              value={formData.password}  
              onChange={(e) => handleInputChange('password', e.target.value)}  
              placeholder="Enter your password"  
              required  
            />  
          </div>  
          <Button type="submit" className="w-full" variant="hero">  
            Login  
          </Button>  
        </form>  
      </TabsContent>  

      <TabsContent value="register" className="space-y-4">  
        <form onSubmit={handleSubmit} className="space-y-4">  
          <div>  
            <Label htmlFor="name">  
              <User className="w-4 h-4 inline mr-2" />  
              Full Name  
            </Label>  
            <Input  
              id="name"  
              value={formData.name}  
              onChange={(e) => handleInputChange('name', e.target.value)}  
              placeholder="Enter your full name"  
              required  
            />  
          </div>  

          {userType === 'student' && (  
            <div>  
              <Label htmlFor="class">  
                <GraduationCap className="w-4 h-4 inline mr-2" />  
                Class  
              </Label>  
              <Select onValueChange={(value) => handleInputChange('class', value)}>  
                <SelectTrigger>  
                  <SelectValue placeholder="Select your class" />  
                </SelectTrigger>  
                <SelectContent>  
                  <SelectItem value="6">Class 6</SelectItem>  
                  <SelectItem value="7">Class 7</SelectItem>  
                  <SelectItem value="8">Class 8</SelectItem>  
                  <SelectItem value="9">Class 9</SelectItem>  
                  <SelectItem value="10">Class 10</SelectItem>  
                  <SelectItem value="11">Class 11</SelectItem>  
                  <SelectItem value="12">Class 12</SelectItem>  
                </SelectContent>  
              </Select>  
            </div>  
          )}  

          <div>  
            <Label htmlFor="dob">  
              <Calendar className="w-4 h-4 inline mr-2" />  
              Date of Birth  
            </Label>  
            <Input  
              id="dob"  
              type="date"  
              value={formData.dob}  
              onChange={(e) => handleInputChange('dob', e.target.value)}  
              required  
            />  
          </div>  

          <div>  
            <Label htmlFor="email">  
              <Mail className="w-4 h-4 inline mr-2" />  
              Email  
            </Label>  
            <Input  
              id="email"  
              type="email"  
              value={formData.email}  
              onChange={(e) => handleInputChange('email', e.target.value)}  
              placeholder="your.email@example.com"  
              required  
            />  
          </div>

<div>  
  <Label htmlFor="mobile">  
    📱 Mobile Number  
  </Label>  
  <Input  
    id="mobile"  
    type="text"  
    value={formData.mobile}  
    onChange={(e) =>  
      handleInputChange("mobile", e.target.value)  
    }  
    placeholder="+91XXXXXXXXXX"  
    required  
  />  
</div>  
              <div>  
                <Label htmlFor="school">  
                  <School className="w-4 h-4 inline mr-2" />  
                  School Name  
                </Label>  
                <Input  
                  id="school"  
                  value={formData.school}  
                  onChange={(e) => handleInputChange('school', e.target.value)}  
                  placeholder="Enter your school name"  
                  required  
                />  
              </div>  <Button type="button" className="w-full" onClick={sendOtp}>  
            Register & Send OTP  
          </Button>  
          {otpSent && (

  <div className="space-y-3 mt-4">  
    <Input  
      placeholder="Enter OTP"  
      value={otp}  
      onChange={(e) => setOtp(e.target.value)}  
    />  <Button onClick={verifyOtp} className="w-full">  
  Verify OTP  
</Button>

  </div>  
              )}  
            </form>  
          </TabsContent>  
        </Tabs>  
        </div>  
      </div>  
      <div className="mt-auto">  
        <Footer />  
      </div>  
    </div>  
  );  
  };  export default AuthPage;