import { type ChangeEvent, type ReactNode } from 'react'
import style from './DropzoneAudiofile.module.scss'
import AudioText from '../AudioText/AudioText';

interface IDropzoneFile {
    onFileDropped: (file: File) => void;
    children: ReactNode
}

function DropzoneAudiofile({
    onFileDropped,
    children
}: IDropzoneFile) {

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onFileDropped(file);
        }

        e.target.value = '';
    }

    return (
        <div className={`${style.dropzone}`}>
            <input
                className={`${style.input}`}
                onChange={handleInputChange}
                type="file"
                accept=".mp3, .wav, .ogg" />
            <AudioText>{children}</AudioText>
        </div>
    )
}

export default DropzoneAudiofile
