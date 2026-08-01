import { useState, type ChangeEvent } from 'react';
import style from './Checkbox.module.scss'

interface ICheckboxProps {
    text: string;
    checked?: boolean;
    onChange: (checked: boolean) => void
}

function Checkbox({
    text,
    checked = false,
    onChange
}: ICheckboxProps) {
    const [isChecked, setIsChecked] = useState(checked);

    const onChangeInputHandler = (event: ChangeEvent<HTMLInputElement>) => {
        setIsChecked(!isChecked)
        onChange(event.target.checked)
    }

    return (
        <div className={`${style.checkboxWrapper}`}>
            <input 
                onChange={onChangeInputHandler}
                checked={isChecked}
                className={`${style.checkbox}`} type="checkbox" />
            <label className={`${style.label}`}>{text}</label>           
        </div>
    )
}

export default Checkbox
