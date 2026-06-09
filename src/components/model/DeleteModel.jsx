import React from 'react';
import Modal from '../ui/Modal';

export default function DeleteModel({ isOpen, onClose, onConfirm, itemType = '', title = "Delete Item", itemName, loading = false }) {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            size="sm"
        >
            <div className="space-y-4">
                <p className="text-md text-slate-600">
                    Are you sure you want to delete this {itemType} {itemName ? 'item' : 'record'}? This action cannot be undone.
                </p>

                {itemName && (
                    <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-md text-red-600 font-medium break-words">
                        {itemName}
                    </div>
                )}

                <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="px-5 py-2.5 border border-slate-200 bg-white rounded-md text-md font-bold text-slate-500 uppercase tracking-wider hover:bg-slate-50 transition-all disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className="px-5 py-2.5 bg-rose-500 text-white rounded-md text-md font-bold uppercase tracking-wider hover:bg-rose-600 shadow-sm transition-all active:scale-95 disabled:opacity-70 flex items-center gap-2"
                    >
                        {loading ? (
                            <>
                                <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Deleting...
                            </>
                        ) : "Delete"}
                    </button>
                </div>
            </div>
        </Modal>
    );
}