declare global {
    interface Window {
        callbackFunction: (message: string) => void;
        // Add other global pywebview injected functions here if any
        // Example: pythonPostMessage: (message: any) => void;
        // Example: pywebview: any;
        
        // For chart handlers like window[chartId].toolBox
        [key: string]: any; 
    }
}

// This export statement makes the file a module, which is necessary for "declare global".
// It doesn't actually export anything, but it satisfies TypeScript's module requirement.
export {}; 