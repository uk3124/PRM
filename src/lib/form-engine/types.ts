export type FormFieldType =
    // Inputs
    'text' | 'textarea' | 'number' | 'email' | 'password' | // Basic
    'select' | 'checkbox' | 'radio' | 'duallist' | 'switch' | 'slider' | 'rating' | 'file' | 'date' | // Advanced
    // Layout & Display
    'section' | 'divider' | 'alert' | 'typography' | 'box' | 'card';

export interface FormFieldOption {
    label: string;
    value: string;
    parentValue?: string;
}

export interface FormFieldStyle {
    width?: 'full' | 'half' | '1/3' | '2/3' | '1/4' | '3/4';
    marginTop?: string;
    marginBottom?: string;
    padding?: string;
    backgroundColor?: string;
    textColor?: string;
    borderColor?: string;
    borderWidth?: string;
    borderRadius?: string;
    textAlign?: 'left' | 'center' | 'right';
}

export interface FormFieldValidation {
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    customMessage?: string;
}

export interface VisibilityRule {
    id: string;
    fieldId: string;
    operator: 'equals' | 'notEquals' | 'contains' | 'greaterThan' | 'lessThan' | 'isEmpty' | 'isNotEmpty';
    value?: string | number | boolean;
}

export interface FormField {
    id: string;
    type: FormFieldType;
    label: string;

    // props
    placeholder?: string;
    helperText?: string;
    defaultValue?: any;
    disabled?: boolean;
    readOnly?: boolean;
    required: boolean;

    // Data
    options?: FormFieldOption[]; // For select, radio, duallist

    // Logic
    parentFieldId?: string; // For cascading options
    rules?: VisibilityRule[]; // Array of conditions (OR/AND logic handled by engine, default AND)

    // Appearance
    style?: FormFieldStyle;

    // Validation
    validation?: FormFieldValidation;

    // Content (for typography/alert)
    content?: string;

    // Container
    children?: FormField[];

    // Legacy support (to be migrated)
    width?: 'full' | 'half';
    condition?: any;
}

export type FormSchema = FormField[];
