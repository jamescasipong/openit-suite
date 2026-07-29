import { useState } from "react";

const useRegister = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  return {
    states: {
        name, 
        email,
        password,
        confirmPassword,
        department,
        showPassword,
        isLoading,
        passwordError,
    },
    setters: {
        setName,
        setEmail,
        setPassword,
        setConfirmPassword,
        setDepartment,
        setShowPassword,
        setIsLoading,
        setPasswordError,
    },
  }
};

export default useRegister