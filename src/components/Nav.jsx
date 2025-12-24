'use client'
import React from 'react'

const Nav = ({total="0", onClick}) => {
  return (
    <div className='h-20 w-full p-4 z-999 bg-white fixed bottom-0 left-0 border border-red flex justify-between items-center'>
        <div className='flex gap-2'>
            <button className='font-bold px-4 py-1 border rounded-full'>Add</button>
            <button 
                className='font-bold px-4 py-1 border rounded-full'
                onClick={onClick}
            >Scan</button>
        </div>
        <strong className='text-2xl'>{Number(total).toLocaleString()}</strong>
    </div>
  )
}

export default Nav
