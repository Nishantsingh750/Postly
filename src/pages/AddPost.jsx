import React from 'react'
import Container  from '../components/Container/Container'
import { PostForm } from '../components'

function AddPost() {
  return (
    <div className='bg-lav-50 py-10'>
        <Container>
            <PostForm />
        </Container>
    </div>
  )
}

export default AddPost