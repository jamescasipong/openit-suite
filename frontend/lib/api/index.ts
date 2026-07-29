// Export both new and legacy function names for compatibility
export { 
  apiPost, 
  apiGet, 
  apiGetById, 
  apiPut, 
  apiDelete,
  // Legacy exports (deprecated)
  createEntity,
  getEntity,
  getEntityById,
  updateEntity,
  deleteEntity,
  postData
} from "./crud";

// Export storage functions
export {
  uploadPDF,
  uploadImage,
  retrievePDF,
  retrieveImage
} from "./storage";