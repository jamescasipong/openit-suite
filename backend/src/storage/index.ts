import path from 'path'
import { createClient } from '@supabase/supabase-js'
// Create a single supabase client for interacting with your database
const supabase = createClient('https://xyzcompany.supabase.co', process.env.PUBLIC_ANON_KEY as string)


const photosControllers = (app: any) => {
    app.post('/upload', async (c: any) => {
        const form = await c.req.parseForm()
      
        const file = form.file[0] // Assuming the file is in the form's 'file' field
        const fileBuffer = file.file
        const filePath = path.join('uploads', file.filename)
      
        // Upload file to Supabase Storage
        const { data, error: uploadError } = await supabase.storage
          .from('your-bucket-name')
          .upload(filePath, fileBuffer)
      
        if (uploadError) {
          return c.json({ error: uploadError.message }, 400)
        }
      
        // Get the public URL of the uploaded file
        const { data: publicUrlData } = supabase.storage
          .from('your-bucket-name')
          .getPublicUrl(filePath)
        const fileUrl = publicUrlData.publicUrl
      
        // Store file URL and metadata in Supabase SQL database
        const { data: insertData, error: insertError } = await supabase
          .from('files')
          .insert([{ file_url: fileUrl, file_name: file.filename, file_type: file.mimetype }])
      
        if (insertError) {
          return c.json({ error: insertError.message }, 400)
        }
      
        return c.json({ message: 'File uploaded successfully', fileUrl: fileUrl }, 200)
    })


    app.get('/files', async (c: any) => {
        const { data, error } = await supabase.from('files').select('*')
      
        if (error) {
          return c.json({ error: error.message }, 400)
        }
      
        return c.json({ files: data })
      })
      
}