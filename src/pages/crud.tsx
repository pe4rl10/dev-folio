import { useState, useEffect } from "react";
import { FiEdit2, FiTrash2, FiEye, FiCode } from 'react-icons/fi';
import CodeMirror from '@uiw/react-codemirror';
import { html } from '@codemirror/lang-html';

interface Style {
    id: number;
    name: string;
    section: string;
    htmlCode: string;
    active: boolean;
}

const initialStyles: Style[] = [
    { 
        id: 1, 
        name: "Simple Header", 
        section: "Header",
        htmlCode: "<header class='flex justify-between items-center p-3'>\n  <h1>Logo</h1>\n  <nav>Navigation</nav>\n</header>",
        active: true 
    },
    { 
        id: 2, 
        name: "Modern Header", 
        section: "Header",
        htmlCode: "<header class='flex justify-between items-center p-4 text-red-500 bg-red-200 shadow-md rounded-b-xl'>\n  <h1>Logo</h1>\n  <nav>Navigation</nav>\n</header>",
        active: false 
    },
    { 
        id: 3, 
        name: "Minimal Header", 
        section: "Header",
        htmlCode: "<header class='flex justify-between items-center p-4 text-blue-600 bg-blue-100 shadow-md rounded-xl'>  <h1 class='text-xl font-bold'>Brand</h1>\n  <nav>\n    <ul class='flex space-x-4'>\n      <li><a href='#'>Home</a></li>\n      <li><a href='#'>About</a></li>\n      <li><a href='#'>Contact</a></li>\n</ul>\n </nav>\n</header>",
        active: false 
    },

];

type EditorTheme = 'light' | 'dark';

const previewStyles = {
    container: {
        minHeight: '100px',
        padding: '1rem',
        borderRadius: '0.375rem',
        background: 'white',
        border: '1px solid rgb(229, 231, 235)'
    },
    containerDark: {
        background: 'rgb(17, 24, 39)',
        border: '1px solid rgb(75, 85, 99)'
    }
};

const Crud = () => {
    const [styleItems, setStyleItems] = useState<Style[]>(initialStyles);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
    const [showModalPreview, setShowModalPreview] = useState(false);
    const [previewContent, setPreviewContent] = useState("");
    const [showCodeMap, setShowCodeMap] = useState<Record<number, boolean>>({});
    const [modalType, setModalType] = useState<"edit" | "add" | null>(null);
    const [currentStyleId, setCurrentStyleId] = useState<number | null>(null);
    const [styleName, setStyleName] = useState("");
    const [sectionName, setSectionName] = useState("");
    const [htmlCode, setHtmlCode] = useState("");
    const [editorTheme, setEditorTheme] = useState<EditorTheme>(
        document.body.classList.contains('dark') ? 'dark' : 'light'
    );

    // Update editor theme when body class changes
    useEffect(() => {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === 'class') {
                    setEditorTheme(document.body.classList.contains('dark') ? 'dark' : 'light');
                }
            });
        });

        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ['class']
        });

        return () => observer.disconnect();
    }, []);

    // Toggle function
    const toggleStatus = (id: number) => {
        setStyleItems((prevStyles) =>
            prevStyles.map((style) =>
                style.id === id ? { ...style, active: !style.active } : style
            )
        );
    };

    // Delete Function
    const deleteStyle = (id: number) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this style?")
        if(confirmDelete) {
            setStyleItems((prevStyles) => prevStyles.filter((style) => style.id !== id));
        }
    };

    // Open Modal for Edit
    const openEditModal = (id: number) => {
        const style = styleItems.find((style) => style.id === id);
        if (style) {
            setCurrentStyleId(id);
            setStyleName(style.name);
            setSectionName(style.section);
            setHtmlCode(style.htmlCode);
            setModalType("edit");
            setIsModalOpen(true);
        }
    };

    // Open Modal for Add
    const openAddModal = () => {
        setCurrentStyleId(null);
        setStyleName("");
        setSectionName("");
        setHtmlCode("");
        setModalType("add");
        setIsModalOpen(true);
    };

    // Save or Add Style
    const handleSave = () => {
        if (!styleName.trim() || !sectionName.trim() || !htmlCode.trim()) {
            alert("Please fill in all fields");
            return;
        }

        if (modalType === "edit" && currentStyleId !== null) {
            setStyleItems((prevStyles) =>
                prevStyles.map((style) =>
                    style.id === currentStyleId 
                        ? { ...style, name: styleName, section: sectionName, htmlCode: htmlCode }
                        : style
                )
            );
        } else if (modalType === "add") {
            const newStyle = {
                id: Math.max(0, ...styleItems.map(s => s.id)) + 1,
                name: styleName,
                section: sectionName,
                htmlCode: htmlCode,
                active: false,
            };
            setStyleItems([...styleItems, newStyle]);
        }
        setIsModalOpen(false);
    };

    // Open Preview Modal
    const openPreviewModal = (htmlCode: string) => {
        setPreviewContent(htmlCode);
        setIsPreviewModalOpen(true);
    };

    // Toggle code visibility for a specific card
    const toggleCodeVisibility = (id: number) => {
        setShowCodeMap(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    return (
        <div className="p-6 space-y-6 bg-gray-50 dark:bg-gray-900">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                    Styles
                </h1>

                <button
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center space-x-2"
                    onClick={openAddModal}
                >
                    <span>Add New Style</span>
                </button>
            </div>

            <div className="space-y-4">
                {styleItems.map((style) => (
                    <div
                        key={style.id}
                        className="p-4 rounded-lg shadow-md transition-all duration-300 hover:shadow-lg bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-lg font-bold text-gray-700 dark:text-gray-100">
                                    {style.name}
                                </h2>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Section: {style.section}
                                </p>
                                <p className="text-sm text-gray-400 dark:text-gray-500">
                                    ID: {style.id}
                                </p>
                            </div>

                            <div className="flex items-center space-x-4">
                                <button
                                    className="p-2 rounded-full cursor-pointer transition-colors duration-200 text-gray-600 hover:text-blue-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-blue-400 dark:hover:bg-gray-700"
                                    onClick={() => toggleCodeVisibility(style.id)} title="View Code"
                                >
                                    {showCodeMap[style.id] ? <FiEye size={18} /> : <FiCode size={18} />}
                                </button>
                                <button
                                    className="p-2 rounded-full cursor-pointer transition-colors duration-200 text-gray-600 hover:text-indigo-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-indigo-400 dark:hover:bg-gray-700"
                                    onClick={() => openEditModal(style.id)} title="Edit Style"
                                >
                                    <FiEdit2 size={18} />
                                </button>
                                <button
                                    className="p-2 rounded-full cursor-pointer transition-colors duration-200 text-gray-600 hover:text-red-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-gray-700"
                                    onClick={() => deleteStyle(style.id)} title="Delete Style"
                                >
                                    <FiTrash2 size={18} />
                                </button>

                                {/* Toggle Button */}
                                <div className="flex items-center">
                                    <div
                                        className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${
                                            style.active 
                                                ? 'bg-indigo-600' 
                                                : 'bg-gray-300 dark:bg-gray-600'
                                        }`}
                                        onClick={() => toggleStatus(style.id)} title="Active Status"
                                    >
                                        <div
                                            className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                                                style.active ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="mt-4">
                            {showCodeMap[style.id] ? (
                                <div className="p-3 rounded-md text-sm font-mono bg-gray-50 text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                                    <pre className="whitespace-pre-wrap">{style.htmlCode}</pre>
                                </div>
                            ) : (
                                <div className="rounded-md overflow-hidden bg-white dark:bg-gray-900">
                                    <div 
                                        style={{
                                            ...previewStyles.container,
                                            ...(document.body.classList.contains('dark') ? previewStyles.containerDark : {})
                                        }}
                                        dangerouslySetInnerHTML={{ __html: style.htmlCode }} 
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal for Add/Edit */}
            {isModalOpen && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/80 z-50 mt-16">
                    <div className="w-full max-w-2xl p-6 rounded-lg shadow-xl bg-white dark:bg-gray-800 max-h-[calc(100vh-8rem)] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                                {modalType === "edit" ? "Edit Style" : "Add New Style"}
                            </h2>
                            <button
                                className="p-2 rounded-full cursor-pointer transition-colors duration-200 text-gray-600 hover:text-blue-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-blue-400 dark:hover:bg-gray-700"
                                onClick={() => setShowModalPreview(!showModalPreview)}
                            >
                                {showModalPreview ? <FiCode size={18} /> : <FiEye size={18} />}
                            </button>
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                                    Style Name
                                </label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 rounded-lg border bg-white border-gray-300 text-gray-900 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={styleName}
                                    onChange={(e) => setStyleName(e.target.value)}
                                    placeholder="Enter style name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                                    Section
                                </label>
                                <select
                                    className="w-full px-3 py-2 rounded-lg border bg-white border-gray-300 text-gray-900 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={sectionName}
                                    onChange={(e) => setSectionName(e.target.value)}
                                >
                                    <option value="">Select a section</option>
                                    <option value="Header">Header</option>
                                    <option value="Navbar">Navbar</option>
                                    <option value="Hero">Hero</option>
                                    <option value="About">About</option>
                                    <option value="Service">Service</option>
                                    <option value="Product">Product</option>
                                    <option value="Contact">Contact</option>
                                    <option value="Footer">Footer</option>
                                </select>
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-1">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        HTML Code
                                    </label>
                                </div>
                                <div className="rounded-lg overflow-hidden border border-gray-300 dark:border-gray-600">
                                    <CodeMirror
                                        value={htmlCode}
                                        height="200px"
                                        extensions={[html()]}
                                        onChange={(value: string) => setHtmlCode(value)}
                                        theme={editorTheme}
                                    />
                                </div>
                                
                                {showModalPreview && (
                                    <div className="mt-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Preview
                                            </label>
                                        </div>
                                        <div 
                                            className="rounded-lg overflow-hidden border border-gray-300 dark:border-gray-600"
                                            style={{
                                                ...previewStyles.container,
                                                ...(document.body.classList.contains('dark') ? previewStyles.containerDark : {})
                                            }}
                                        >
                                            <div dangerouslySetInnerHTML={{ __html: htmlCode }} />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                className="px-4 py-2 rounded-lg transition-colors duration-200 bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300"
                                onClick={() => setIsModalOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                                onClick={handleSave}
                            >
                                {modalType === "edit" ? "Save Changes" : "Add Style"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Preview Modal */}
            {isPreviewModalOpen && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/80 z-50 mt-16">
                    <div className="w-full max-w-4xl p-6 rounded-lg shadow-xl bg-white dark:bg-gray-800 max-h-[calc(100vh-8rem)] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4"> 
                            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                                Preview
                            </h2>
                            <button
                                className="p-2 rounded-full transition-colors duration-200 text-gray-600 hover:text-red-600 cursor-pointer hover:bg-gray-100 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-gray-700"
                                onClick={() => setIsPreviewModalOpen(false)}
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 p-4">
                            <div dangerouslySetInnerHTML={{ __html: previewContent }} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Crud;
