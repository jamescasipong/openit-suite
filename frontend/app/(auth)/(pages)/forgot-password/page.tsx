
import Footer from "@/components/shared/footer";
import ForgotPasswordForm from "../../components/ForgotPasswordForm";
import AuthHeader from "../../components/AuthHeader";

export default function ResetPasswordPage() {


  return (
    <div className="min-h-screen bg-muted flex flex-col">
      <AuthHeader/>
      <ForgotPasswordForm />
      <Footer/>
    </div>
  );
}