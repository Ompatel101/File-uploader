import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

import axios from 'axios';
import {
    FileAudio,
    FileIcon,
    FileImage,
    FileText,
    FileVideo,
    Plus,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { addFiles, removeFile, setFileProgress, setFileUploaded, clearFiles } from '../redux/filesSlice';

function FileUpload() {
    const dispatch = useDispatch();
    const files = useSelector((state) => state.files.files);
    const [uploading, setUploading] = useState(false);
    const [localFiles, setLocalFiles] = useState([]);
    const inputRef = useRef(null);

    function handleFileSelect(e) {
        if (!e.target.files?.length) {
            return;
        }

        const newFiles = Array.from(e.target.files);

        const reduxFiles = newFiles.map((file) => ({
            name: file.name,
            size: file.size,
            type: file.type,
        }));

        const existingFiles = files.map((file) => ({
            name: file.name,
            size: file.size,
            type: file.type,
        }));
        setLocalFiles((prevFiles) => [...prevFiles, ...newFiles.map((file) => ({ file, id: file.name })),])
        const filesToAdd = reduxFiles.filter(
            (newFile) =>
                !existingFiles.some(
                    (existingFile) =>
                        existingFile.name === newFile.name &&
                        existingFile.type === newFile.type
                )
        );

        if (filesToAdd.length > 0) {
            dispatch(addFiles(filesToAdd));
        }

        if (inputRef.current) {
            inputRef.current.value = '';
        }
    }


    async function handleUpload() {
        if (localFiles.length === 0 || uploading) return;

        setUploading(true);

        const uploadPromises = localFiles.map(async ({ file, id }) => {
            const formData = new FormData();
            formData.append('file', file);

            try {
                await axios.post('https://httpbin.org/post', formData, {
                    onUploadProgress: (progressEvent) => {
                        const progress = Math.round(
                            (progressEvent.loaded * 100) / (progressEvent.total || 1)
                        );
                        dispatch(setFileProgress({ id, progress }));
                    },
                });

                dispatch(setFileUploaded({ id }));
                toast.success(`${file.name} uploaded successfully!`);
            } catch (error) {
                console.error(error);
                toast.error(`Error uploading ${file.name}. Please try again.`);
            }
        });

        await Promise.all(uploadPromises);
        setLocalFiles([]);
        setUploading(false);
        setTimeout(() => {
            handleClear();
        }, 100);
    }


    function handleClear() {
        dispatch(clearFiles());
    }

    return (
        <div className="flex flex-col p-4 gap-4">
            <h2 className="text-xl font-bold">File Upload</h2>
            <div className="flex gap-2">
                <FileInput inputRef={inputRef} disabled={uploading} onFileSelect={handleFileSelect} />
                <ActionButtons
                    disabled={files.length === 0 || uploading}
                    onUpload={handleUpload}
                    onClear={handleClear}
                />
            </div>
            <FileList files={files} onRemove={(id) => dispatch(removeFile(id))} uploading={uploading} />
        </div>
    );
}

function FileInput({ inputRef, disabled, onFileSelect }) {
    return (
        <>
            <input
                type="file"
                ref={inputRef}
                onChange={onFileSelect}
                multiple
                className="hidden"
                id="file-upload"
                disabled={disabled}
            />
            <label
                htmlFor="file-upload"
                className={`flex cursor-pointer items-center gap-2 font-medium border rounded-md bg-grayscale-700 px-4 py-2 hover:opacity-90 ${disabled ? 'opacity-50' : ''}`}
            >
                <Plus size={18} />
                Select Files
            </label>
        </>
    );
}

function ActionButtons({ onUpload, onClear, disabled }) {
    return (
        <>
            <button onClick={onUpload} disabled={disabled} className={`flex font-medium items-center bg-linear-to-r from-yellow-200 to-yellow-500 gap-2 border-none px-3 rounded-md ${disabled ? 'opacity-50' : ''}`}>
                <Upload size={18} />
                Upload
            </button>
            <button onClick={onClear} className={`flex items-center gap-2 font-medium bg-linear-to-r from-yellow-200 to-yellow-500 border-none px-3 rounded-md ${disabled ? 'opacity-50' : ''}`} disabled={disabled}>
                <Trash2 size={18} />
                Clear All
            </button>
        </>
    );
}

function FileList({ files, onRemove, uploading }) {
    if (files.length === 0) {
        return null;
    }

    return (
        <div className="space-y-2">
            <h3 className="font-semibold">Files:</h3>
            <div className="space-y-2">
                {files.map((file) => (
                    <FileItem key={file.id} file={file} onRemove={onRemove} uploading={uploading} />
                ))}
            </div>
        </div>
    );
}

function FileItem({ file, onRemove, uploading }) {
    const Icon = getFileIcon(file.type);

    return (
        <div className="space-y-2 border rounded-md bg-gray-100 p-4">
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <Icon size={40} className="text-primary-500" />
                    <div className="flex flex-col">
                        <span className="font-medium">{file.name}</span>
                        <div className="flex items-center gap-2 text-xs text-grayscale-400">
                            <span>{formatFileSize(file.size)}</span>
                            <span>•</span>
                            <span>{file.type || 'Unknown type'}</span>
                        </div>
                    </div>
                </div>
                {!uploading && (
                    <button onClick={() => onRemove(file.id)} className="bg-none p-0">
                        <X size={16} />
                    </button>
                )}
            </div>
            <div className="text-right text-xs">
                {file.uploaded ? 'Completed' : `${Math.round(file.progress)}%`}
            </div>
            <ProgressBar progress={file.progress} />
        </div>
    );
}

function ProgressBar({ progress }) {
    return (
        <div className="h-2 w-full overflow-hidden rounded-full backdrop-grayscale-25">
            <div
                className="h-full bg-linear-to-r from-yellow-200 to-yellow-400 transition-all duration-300"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}

const getFileIcon = (mimeType) => {
    if (mimeType.startsWith('image/')) return FileImage;
    if (mimeType.startsWith('video/')) return FileVideo;
    if (mimeType.startsWith('audio/')) return FileAudio;
    if (mimeType === 'application/pdf') return FileText;
    return FileIcon;
};

const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

export default FileUpload;
