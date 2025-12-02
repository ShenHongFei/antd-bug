import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'

import { Form } from 'antd'


createRoot(
    document.querySelector('.root')
).render(<Root />)


function Root () {
    let [_, set_state] = useState(0)
    
    useEffect(() => {
        set_state(1)
    }, [ ])
    
    return <Form />
}
