import React from 'react'

const layout = async({children}:{children:React.ReactNode}) => {
   
  return (
    <div className="container mx-auto px-4 py-6 md:py-8">
      {children}
    </div>
  )
}

export default layout