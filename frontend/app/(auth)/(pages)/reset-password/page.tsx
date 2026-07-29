'use client'

import { Suspense } from "react";
import ResetPasswordForm from "./form-page";
import { de } from "date-fns/locale";

 const ResetPage = () => {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
};

export default ResetPage;