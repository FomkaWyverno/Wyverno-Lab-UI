import type { ReactNode } from "react";
import style from './MintHighlight.module.scss'
interface IHighlightProps {
    children: ReactNode;
}

function MintHighlight({
    children
}: IHighlightProps) {

    return (
        <span className={`${style.highlight}`}>{children}</span>
    )
}

export default MintHighlight
