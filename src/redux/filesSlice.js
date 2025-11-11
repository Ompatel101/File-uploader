import { createSlice } from '@reduxjs/toolkit';


const initialState = {
    files: [],
};

const filesSlice = createSlice({
    name: 'files',
    initialState,
    reducers: {
        addFiles: (state, action) => {
            const newFiles = action.payload.map((file) => ({
                id: file.name,
                name: file.name,
                size: file.size,
                type: file.type,
                progress: 0,
                uploaded: false,
            }));
            state.files = [...state.files, ...newFiles];
        },
        removeFile: (state, action) => {
            state.files = state.files.filter((file) => file.id !== action.payload);
        },
        setFileProgress: (state, action) => {
            const { id, progress } = action.payload;
            const file = state.files.find((file) => file.id === id);
            if (file) {
                file.progress = progress;
            }
        },
        setFileUploaded: (state, action) => {
            const { id } = action.payload;
            const file = state.files.find((file) => file.id === id);
            if (file) {
                file.uploaded = true;
            }
        },
        clearFiles: (state) => {
            state.files = [];
        },
    },
});

export const { addFiles, removeFile, setFileProgress, setFileUploaded, clearFiles } = filesSlice.actions;

export default filesSlice.reducer;
