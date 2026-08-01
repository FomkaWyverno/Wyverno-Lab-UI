import type { ReactNode } from 'react'
import style from './AudioText.module.scss'

interface IAudioProps {
    children: ReactNode
}

function AudioText({
    children
}: IAudioProps) {

    return (
        <span className={`${style.text}`}>{children}</span>
    )
}

export default AudioText
