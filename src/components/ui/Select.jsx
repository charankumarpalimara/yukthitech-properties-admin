import React from 'react';
import { ChevronDown, XCircle } from 'lucide-react';
import { PF_INPUT, PF_LABEL_MB1 } from './formFieldClasses';

const Select = ({
    label,
    value,
    onChange,
    options = [],
    placeholder = "",
    className = "",
    labelClassName = "",
    containerClassName = "",
    error = null
}) => {
    return (
        <div className={`flex flex-col gap-2 ${containerClassName}`}>
            {label && (
                <label className={`${PF_LABEL_MB1} ${labelClassName}`}>
                    {label}
                </label>
            )}
            <div className="relative group">
                <select
                    value={value}
                    onChange={onChange}
                    className={`${PF_INPUT} appearance-none cursor-pointer pr-10 ${
                        error
                            ? 'border-rose-300 text-rose-700 focus:border-rose-500 focus:ring-rose-500/20'
                            : ''
                    } ${className}`}
                >
                    {placeholder && <option value="" disabled>{placeholder}</option>}
                    {options.map((option) => {
                        const isObject = typeof option === 'object';
                        const val = isObject ? option.value : option;
                        const labelText = isObject ? option.label : option;
                        return (
                            <option key={val} value={val}>
                                {labelText}
                            </option>
                        );
                    })}
                </select>
                <div
                    className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                        error ? 'text-rose-400' : 'text-slate-400 group-focus-within:text-primary'
                    }`}
                >
                    <ChevronDown size={16} strokeWidth={2} />
                </div>
            </div>
            {error && (
                <p className="text-md text-rose-500 mt-0.5 flex items-center gap-1 font-medium">
                    <XCircle size={10} /> {error}
                </p>
            )}
        </div>
    );
};

export default Select;
