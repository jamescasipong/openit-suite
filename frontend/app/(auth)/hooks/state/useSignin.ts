import { useState } from "react";

export const useSignin = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showTotpInput, setShowTotpInput] = useState(false);
    const [formData, setFormData] = useState({
      email: "",
      password: "",
      totpToken: "",
      rememberMe: false,
    });

    return {
        loading,
        setLoading,
        error,
        setError,
        showTotpInput,
        setShowTotpInput,
        formData,
        setFormData,
    } 
}