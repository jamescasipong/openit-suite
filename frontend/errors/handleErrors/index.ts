
import { Dispatch, SetStateAction } from "react";
import { handleAxiosErrors } from "./handleAxiosError";

type SetErrorType = Dispatch<SetStateAction<string>> | ((error: string) => void)

export interface HandleErrorsProps {
  error: any;
  thrown?: boolean;
  callback?: (error: string) => void;
  setError?: SetErrorType;
};

const handleErrors = (pros: HandleErrorsProps): string => {
  const { error, thrown = false, setError, callback } = pros;

  handleAxiosErrors({ error, setError, thrown, callback });

  const loggerUtil = () => {
    console.error("Not Found Error:", error.message);

    if (setError) {
      setError(error.message || "An unexpected error occurred.");
    }
    callback && callback(error.message || "An unexpected error occurred.");
  };

  if (thrown) {
    loggerUtil();
    throw new Error(error.message || "An unexpected error occurred.");
  }

  loggerUtil();
  return error.message || "An unexpected error occurred.";
};


export * from "./handleAxiosError";
export default handleErrors;