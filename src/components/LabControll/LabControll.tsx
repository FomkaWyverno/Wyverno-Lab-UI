import { useEffect, useRef, type MouseEvent } from "react";
import Checkbox from "../Checkbox/Checkbox"
import style from './LabControll.module.scss'

interface ILabControllProps {
    onClickProcess: (event: MouseEvent<HTMLButtonElement>) => void;
    onClickSave: () => void;
    onChangeCheckboxEQ: (check: boolean) => void;
    onChangeCheckboxCompressor: (check: boolean) => void;

    isReadyToProcess: boolean;
    isProcessing: boolean;
    hasProcessed: boolean;

    textToProcess: string;
    textProcessing: string;

    textSave: string;
}

function LabControll({
    onClickProcess,
    onClickSave,
    onChangeCheckboxEQ,
    onChangeCheckboxCompressor,

    isReadyToProcess,
    isProcessing,
    hasProcessed,

    textToProcess,
    textProcessing,

    textSave
}: ILabControllProps) {
    const buttonProccessRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const button = buttonProccessRef.current;
        if (!button) return;

        if (!isProcessing) {
            button.textContent = textToProcess;
            return
        }

        let points = 0;
        const animation = setInterval(() => {

            if (button) {
                if (points > 3) points = 0;
                button.textContent = `${textProcessing}${'.'.repeat(points)}`
                points++;
            }

        }, 500);

        return () => window.clearInterval(animation);
    }, [isProcessing])

    return (
        <div className={`${style.labPanel}`}>
            <div className={`${style.panelCheckbox}`}>
                <span className={`${style.settingsText}`}>Налаштування</span>
                <Checkbox text="EQ" checked={true} onChange={onChangeCheckboxEQ} />
                <Checkbox text="Compressor" checked={true} onChange={onChangeCheckboxCompressor} />
            </div>

            <button
                ref={buttonProccessRef}
                onClick={onClickProcess}
                className={`${style.button} ${isReadyToProcess ? style.buttonAllow : ''}`}></button>

            <button
                className={`${style.button} ${hasProcessed ? style.buttonAllow : ''}`}
                onClick={onClickSave}>{textSave}</button>
        </div>
    )
}

export default LabControll
