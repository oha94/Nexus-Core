import React from 'react';
import { FieldDefinition } from '../config/manifest';

interface DynamicFormProps {
    fields: FieldDefinition[];
    values: Record<string, any>;
    onChange: (values: Record<string, any>) => void;
}

export const DynamicForm: React.FC<DynamicFormProps> = ({ fields, values, onChange }) => {
    const handleChange = (name: string, value: any) => {
        onChange({
            ...values,
            [name]: value,
        });
    };

    return (
        <div className="dynamic-form grid grid-cols-1 gap-4">
            {fields.map((field) => (
                <div key={field.name} className="form-group flex flex-col">
                    <label htmlFor={field.name} className="mb-1 font-medium text-gray-700">
                        {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>

                    {field.type === 'select' ? (
                        <select
                            id={field.name}
                            value={values[field.name] || ''}
                            onChange={(e) => handleChange(field.name, e.target.value)}
                            className="p-2 border rounded border-gray-300"
                            required={field.required}
                        >
                            <option value="">Sélectionner...</option>
                            {field.options?.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    ) : (
                        <input
                            type={field.type}
                            id={field.name}
                            value={values[field.name] || ''}
                            onChange={(e) => handleChange(field.name, field.type === 'number' ? parseFloat(e.target.value) : e.target.value)}
                            className="p-2 border rounded border-gray-300"
                            required={field.required}
                        />
                    )}
                </div>
            ))}
        </div>
    );
};
