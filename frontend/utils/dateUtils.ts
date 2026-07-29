import { format } from "date-fns";

const formatDate = (dateString: string | null | undefined) => {
  if (!dateString) return "N/A";
  try {
    return format(new Date(dateString), "yyyy-MM-dd");
  } catch (error) {
    return dateString;
  }
};

export const get30DaysAgo = (): Date => {
  const today = new Date();

  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);
  
  return thirtyDaysAgo;
}

export const get90DaysAgo = (): Date => {
  const today = new Date();

  const date = new Date(today);
  date.setDate(today.getDate() - 90);
  
  return date;
}

export { formatDate };
