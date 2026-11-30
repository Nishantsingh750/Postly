import React from 'react'
import {Editor } from '@tinymce/tinymce-react';
import {Controller } from 'react-hook-form';


export default function RTE({name, control, label, defaultValue =""}) {
  return (
    <div className='w-full'> 
    {label && <label className='mb-1.5 block text-sm font-semibold'>{label}</label>}

  <Controller
  name={name || "content"}
  control={control}
  defaultValue={defaultValue}
  render={({ field: { onChange, value } }) => (
    <Editor
      apiKey="0wwnqxjl18bmu6w3cnic0febeeajwm1013ffl4gy42gqbm0x"
      value={value} // ✅ add this line
      onEditorChange={(content) => onChange(content)}
      init={{
        height: 500,
        menubar: true,
        plugins: [
          "advlist", "autolink", "lists", "link", "image", "charmap", "preview", 
          "anchor", "searchreplace", "visualblocks", "code", "fullscreen",
          "insertdatetime", "media", "table", "help", "wordcount"
        ],
        toolbar:
          "undo redo | blocks | bold italic forecolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | removeformat | help",
      }}
    />
  )}
/>
 

     </div>
  )
}
