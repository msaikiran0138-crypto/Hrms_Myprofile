"use client";

import React, { useState, useEffect } from "react";
import {
  Folder,
  FileText,
  Image as ImageIcon,
  MoreVertical,
  Download,
  Share2,
  Trash2,
  UploadCloud,
  Search,
  Grid,
  List,
  HardDrive,
  Shield,
} from "lucide-react";

interface DocFile {
  id: number;
  name: string;
  type: string;
  size: number;
  date: string;
  category: string;
  url: string;
}

export default function MyDocumentsPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [files, setFiles] = useState<DocFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [storageUsed, setStorageUsed] = useState(0);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const MAX_STORAGE = 50 * 1024 * 1024 * 1024;
  const userId = 1;

  const categories = [
    { id: "personal", name: "Personal ID", color: "text-blue-500", bg: "bg-blue-100" },
    { id: "education", name: "Education", color: "text-purple-500", bg: "bg-purple-100" },
    { id: "employment", name: "Employment", color: "text-emerald-500", bg: "bg-emerald-100" },
    { id: "tax", name: "Tax & Legal", color: "text-orange-500", bg: "bg-orange-100" },
  ];

  // ------------------ FETCH DOCUMENTS ------------------
  const fetchDocuments = async () => {
    setLoading(true);
    try {
      let url = `/api/documents/list?userId=${userId}`;
      if (selectedCategory) url += `&category=${selectedCategory}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await fetch(url);
      let data = await res.json();

      // Map files to include frontend URL
      const mapped = data.map((file: any) => ({
        ...file,
        url: `http://localhost:8080/hrms_uploads/${file.filename}`, // adjust filename field
      }));

      setFiles(mapped);
    } catch (err) {
      console.error("Error fetching documents:", err);
    } finally {
      setLoading(false);
    }
  };

  // ------------------ FETCH STORAGE ------------------
  const fetchStorage = async () => {
    try {
      const res = await fetch(`/api/documents/storage?userId=${userId}`);
      const data = await res.json();
      setStorageUsed(data.used);
    } catch (err) {
      console.error("Error fetching storage:", err);
    }
  };

  // ------------------ UPLOAD FILE ------------------
  const handleUpload = async (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!selectedCategory) {
      alert("Please select a category before uploading.");
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("userId", userId.toString());
    formData.append("category", selectedCategory);

    try {
      await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      // REFRESH DOCUMENTS FOR CURRENT CATEGORY
      await fetchDocuments();
      await fetchStorage();
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Upload failed!");
    } finally {
      setUploading(false);
    }
  };

  // ------------------ DOWNLOAD FILE ------------------
  const handleDownload = async (file: DocFile) => {
    if (!file.url) return;

    const res = await fetch(file.url);
    if (!res.ok) {
      alert("Download failed");
      return;
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();

    window.URL.revokeObjectURL(url);
  };

  // ------------------ DELETE FILE ------------------
  const handleDelete = async (id: number) => {
    await fetch("/api/documents/delete", {
      method: "DELETE",
      body: JSON.stringify({ id }),
    });
    fetchDocuments();
  };

  const handleMultiDelete = async () => {
    await fetch("/api/documents/delete-multiple", {
      method: "DELETE",
      body: JSON.stringify({ ids: selectedIds }),
    });
    setSelectedIds([]);
    fetchDocuments();
  };

  // ------------------ SHARE FILE ------------------
  const handleShare = async (id: number) => {
    try {
      const res = await fetch("/api/documents/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await res.json();
      if (data?.shareUrl) {
        navigator.clipboard.writeText(data.shareUrl);
        alert("Share link copied to clipboard!");
      }
    } catch (err) {
      console.error("Share failed:", err);
      alert("Share failed!");
    }
  };

  const getFileIcon = (type: string) => {
    if (type === "image") return <ImageIcon size={24} className="text-purple-500" />;
    return <FileText size={24} className="text-red-500" />;
  };

  // ------------------ INITIAL LOAD ------------------
  useEffect(() => {
    fetchDocuments();
    fetchStorage();
  }, [selectedCategory, search]);

  return (
    <div className="min-h-screen space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
      {/* HERO SECTION */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1">
          <h1 className="text-4xl font-black text-slate-800 tracking-tight">My Vault</h1>
          <p className="text-slate-500 mt-2 font-medium text-lg">
            Securely manage your personal and professional documents.
          </p>
        </div>

        {/* STORAGE CARD */}
        <div className="bg-slate-900 text-white p-6 rounded-[2rem] shadow-xl md:w-96 relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest">
                <HardDrive size={14} />
                Cloud Storage
              </div>
              <span className="bg-white/10 px-2 py-0.5 rounded-md text-xs font-bold">Pro Plan</span>
            </div>

            <div className="flex items-end gap-1">
              <h3 className="text-3xl font-black">
                {(storageUsed / (1024 * 1024 * 1024)).toFixed(2)}
                <span className="text-lg text-slate-400"> GB</span>
              </h3>

              <span className="text-slate-400 font-medium mb-1.5">
                used of {MAX_STORAGE / (1024 * 1024 * 1024)} GB
              </span>
            </div>

            <div className="w-full h-2 bg-slate-700/50 rounded-full mt-4 overflow-hidden">
              <div
                className="h-full bg-blue-500"
                style={{ width: `${(storageUsed / MAX_STORAGE) * 100}%` }}
              />
            </div>

            <div className="w-full h-2 bg-slate-700/50 rounded-full mt-4 overflow-hidden flex">
              <div className="h-full bg-blue-500 w-[40%]" />
              <div className="h-full bg-purple-500 w-[20%]" />
              <div className="h-full bg-emerald-500 w-[10%]" />
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH + ACTIONS */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <div className="relative w-full md:w-96 group">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-indigo-500 transition-colors"
            size={20}
          />
          <input
            type="text"
            placeholder="Search your files..."
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl text-slate-700 font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder:text-slate-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* GRID/LIST */}
          <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "grid" ? "bg-white shadow text-slate-800" : "text-slate-400"
              }`}
            >
              <Grid size={18} />
            </button>

            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "list" ? "bg-white shadow text-slate-800" : "text-slate-400"
              }`}
            >
              <List size={18} />
            </button>
          </div>

          {/* UPLOAD */}
          <label className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/30 transition-all hover:scale-105 cursor-pointer">
            <UploadCloud size={18} />
            {uploading ? "Uploading..." : "Upload"}
            <input type="file" className="hidden" onChange={handleUpload} />
          </label>
        </div>
      </div>

      {/* CATEGORIES */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group ${
              selectedCategory === cat.id ? "ring-2 ring-indigo-500" : ""
            }`}
          >
            <div
              className={`w-12 h-12 rounded-2xl ${cat.bg} flex items-center justify-center ${cat.color} mb-4 group-hover:scale-110 transition-transform`}
            >
              <Folder size={24} fill="currentColor" className="opacity-80" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">{cat.name}</h3>
          </div>
        ))}
      </div>

      {/* FILES SECTION */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-800 ml-2">Recent Files</h2>

        {loading ? (
          <p className="text-center text-slate-400">Loading documents...</p>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {files.map((file) => (
              <div
                key={file.id}
                className="group bg-white rounded-[2rem] p-4 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white via-white to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6 gap-3 z-10">
                  <button
                    onClick={() => handleDownload(file)}
                    className="p-2 bg-slate-900 text-white rounded-full hover:scale-110 transition-transform shadow-lg"
                  >
                    <Download size={16} />
                  </button>

                  <button
                    onClick={() => handleShare(file.id)}
                    className="p-2 bg-white border border-slate-200 text-slate-600 rounded-full hover:scale-110 transition-transform shadow-lg"
                  >
                    <Share2 size={16} />
                  </button>

                  <button
                    onClick={() => handleDelete(file.id)}
                    className="p-2 bg-red-50 text-red-500 rounded-full hover:scale-110 transition-transform shadow-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="aspect-[4/3] bg-slate-50 rounded-[1.5rem] flex items-center justify-center mb-4 relative overflow-hidden group-hover:bg-slate-100 transition-colors">
                  <div className="transform group-hover:scale-110 transition-transform duration-500">
                    {getFileIcon(file.type)}
                  </div>

                  <div className="absolute top-3 right-3">
                    <button className="text-slate-300 hover:text-slate-600">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </div>

                <div className="px-2">
                  <h4 className="font-bold text-slate-800 truncate" title={file.name}>
                    {file.name}
                  </h4>

                  <div className="flex justify-between items-center mt-1">
                    <p className="text-xs text-slate-400">{file.date}</p>
                    <p className="text-xs font-bold bg-slate-100 px-2 py-1 rounded-md text-slate-500">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="p-4 pl-6 text-xs font-bold text-slate-400 uppercase">Name</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase">Category</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase">Date</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase">Size</th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase text-right pr-6">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {files.map((file) => (
                  <tr
                    key={file.id}
                    className="border-b border-slate-50 last:border-none hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="p-4 pl-6 flex items-center gap-3">
                      {getFileIcon(file.type)}
                      <span className="font-bold text-slate-700">{file.name}</span>
                    </td>

                    <td className="p-4">
                      <span className="bg-slate-100 text-slate-500 text-xs font-bold px-2 py-1 rounded-md uppercase">
                        {file.category}
                      </span>
                    </td>

                    <td className="p-4 text-sm text-slate-500">{file.date}</td>

                    <td className="p-4 text-sm font-bold text-slate-800">
                      {(file.size / 1024).toFixed(1)} KB
                    </td>

                    <td className="p-4 text-right pr-6">
                      <button className="text-slate-400 hover:text-indigo-600 transition-colors">
                        <MoreVertical size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SECURE FOOTER */}
      <div className="flex items-center justify-center gap-2 text-slate-400 text-xs font-medium py-4">
        <Shield size={16} className="text-emerald-500" />
        <span>End-to-end encrypted storage provided by Zentra Secure</span>
      </div>
    </div>
  );
}
