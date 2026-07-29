import axios from "axios";
import { InternalServerError, NotFoundError, UnauthorizedError, ValidationError } from "../ApiErrors";
import { HandleErrorsProps } from ".";

export const handleAxiosErrors = (props: HandleErrorsProps) => {
  const { error, setError, thrown = false, callback } = props;

  const errors = [
    ValidationError,
    UnauthorizedError,
    NotFoundError,
    InternalServerError,
  ];

  if (errors.some((err) => error instanceof err)) {
    if (error instanceof ValidationError) {
      console.error("Not Found Error:", error.message);
    }
    if (error instanceof UnauthorizedError) {
      console.error("Not Found Error:", error.message);
    }
    if (error instanceof NotFoundError) {
      console.error("Not Found Error:", error.message);
    }
    if (error instanceof InternalServerError) {
      console.error("Not Found Error:", error.message);
    }

    if (setError) {
      setError(error.message);
    }
    if (thrown) {
      throw error;
    }

    callback && callback(error.message);
    return error.message;
  }

  if (axios.isAxiosError(error)) {
    console.error(
      "Axios Error:",
      error.response?.data?.message || error.message
    );
    if (setError) {
      setError(error.response?.data?.message || error.message);
    }
    if (thrown) {
      throw new Error(error.response?.data?.message || error.message);
    }
    callback && callback(error.response?.data?.message || error.message);
    return error.response?.data?.message || error.message;
  }
};
